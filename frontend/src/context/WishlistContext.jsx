'use client';

import { createContext, useCallback, useContext, useState, useEffect, useRef } from 'react';
import { accountFetch, session, updateCustomer, useAccount } from '@/lib/account';
import { productAPI } from '@/lib/api';

const WishlistContext = createContext();

const WISHLIST_KEY = 'amul-wishlist';
const PENDING_KEY = 'neerza-wishlist-pending';
const notLoaded = [];

function savedItems() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch { return []; }
}

const savePending = (account, changes) => localStorage.setItem(PENDING_KEY, JSON.stringify({ account, changes }));

/** Hearts tapped but not yet saved to the account: { productId: true or false }. */
function pendingFor(account) {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(PENDING_KEY)); } catch { /* Start again below. */ }
  if (saved?.account === account) return saved.changes;
  // Just signed in on this device, so add what was saved here as a guest.
  const changes = Object.fromEntries(savedItems().slice(0, 300).map((item) => [item._id, true]));
  savePending(account, changes);
  return changes;
}

/** Full products for ids saved on another phone. */
async function findProducts(ids) {
  if (!ids.length) return [];
  const [{ data }, { combineCatalog }] = await Promise.all([productAPI.getAll({ limit: 500 }), import('@/data/catalog')]);
  return combineCatalog(data.products || data).filter((product) => ids.includes(product._id));
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(notLoaded);
  const accountId = useAccount()?.id;
  const syncing = useRef(false);
  const syncAgain = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch (e) {
      console.error('Failed to load wishlist', e);
    }

    // Keep other open tabs of the shop on the same list.
    const sync = (event) => {
      if (event.key !== WISHLIST_KEY) return;
      try {
        setItems(JSON.parse(event.newValue) || []);
      } catch { /* Ignore a value we can't read. */ }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    // Saving before the load above would wipe the list in a second tab.
    if (items === notLoaded) return;
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  }, [items]);

  // Sends new hearts to the account and takes over its list.
  const syncAccount = useCallback(async () => {
    syncAgain.current = true;
    if (syncing.current) return;
    syncing.current = true;
    try {
      while (syncAgain.current) {
        syncAgain.current = false;
        const id = session()?.customer.id;
        if (!id) break;
        const sent = pendingFor(id);
        const { customer, wishlist } = await accountFetch('/wishlist', {
          method: 'PATCH',
          body: { add: Object.keys(sent).filter((key) => sent[key]), remove: Object.keys(sent).filter((key) => !sent[key]) },
        });
        if (session()?.customer.id !== id) continue;
        updateCustomer(customer);
        const left = Object.entries(pendingFor(id)).filter(([key, saved]) => sent[key] !== saved);
        savePending(id, Object.fromEntries(left));

        const here = new Set(savedItems().map((item) => item._id));
        const found = await findProducts(wishlist.filter((key) => !here.has(key)));
        if (session()?.customer.id !== id) continue;
        setItems((current) => {
          // A heart tapped while this was loading still counts.
          const late = pendingFor(id);
          const products = new Map([...found, ...current].map((product) => [product._id, product]));
          const ids = new Set([...wishlist, ...Object.keys(late)].filter((key) => late[key] !== false));
          return [...ids].map((key) => products.get(key)).filter(Boolean);
        });
      }
    } catch {
      // Offline or asleep. The changes stay saved for the next try.
    } finally {
      syncing.current = false;
    }
  }, []);

  useEffect(() => {
    if (!accountId) return undefined;
    const soon = setTimeout(syncAccount, 0);
    return () => clearTimeout(soon);
  }, [accountId, syncAccount]);

  const change = (product, saved) => {
    if (accountId) savePending(accountId, { ...pendingFor(accountId), [product._id]: saved });
    setItems((prev) => {
      const others = prev.filter((i) => i._id !== product._id);
      return saved ? [...others, product] : others;
    });
    if (accountId) syncAccount();
  };

  const isInWishlist = (id) => items.some((i) => i._id === id);

  const clearWishlist = () => {
    localStorage.removeItem(PENDING_KEY);
    setItems([]);
  };

  return (
    <WishlistContext.Provider value={{
      items,
      toggleWishlist: (product) => change(product, !isInWishlist(product._id)),
      isInWishlist,
      clearWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
}
