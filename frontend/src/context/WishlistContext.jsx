'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const WishlistContext = createContext();

const WISHLIST_KEY = 'amul-wishlist';
const notLoaded = [];

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(notLoaded);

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

  const toggleWishlist = (product) => {
    setItems((prev) => {
      const exists = prev.find((i) => i._id === product._id);
      if (exists) return prev.filter((i) => i._id !== product._id);
      return [...prev, product];
    });
  };

  const isInWishlist = (id) => items.some((i) => i._id === id);

  const removeFromWishlist = (id) => {
    setItems((prev) => prev.filter((i) => i._id !== id));
  };

  return (
    <WishlistContext.Provider value={{ items, toggleWishlist, isInWishlist, removeFromWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
}
