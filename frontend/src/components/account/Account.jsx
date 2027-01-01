'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, LockKeyhole, LogOut, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { canOrder, enrichLiveProduct } from '@/data/catalog';
import { accountFetch, signOut, useAccount } from '@/lib/account';
import { productAPI } from '@/lib/api';
import { forgetCustomer } from '@/lib/customer';
import { forgetSentOrder } from '@/lib/order';
import { formatPrice } from '@/lib/utils';

const STATUS = {
  new: 'Waiting for the shop',
  ready: 'Ready for pickup',
  done: 'Picked up',
  cancelled: 'Cancelled',
};

const day = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Account() {
  const account = useAccount();
  const router = useRouter();
  const { logout: leaveAdmin } = useAuth();
  const { addCombo, getItemQty } = useCart();
  const { items: wishlist, clearWishlist } = useWishlist();
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState('');
  const id = account?.id;

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    const load = () => accountFetch('/orders').then(({ orders }) => {
      if (!active) return;
      setLoaded({ id, orders });
      setFailed(false);
    }).catch(() => { if (active) setFailed(true); });
    load();
    // Coming back to the page shows whether the order is ready.
    const refresh = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', refresh);
    return () => { active = false; document.removeEventListener('visibilitychange', refresh); };
  }, [id, attempt]);

  async function orderAgain(order) {
    setAdding(order._id);
    try {
      // Use today's products and prices, not the old ones.
      const { data } = await productAPI.getAll({ limit: 500 });
      const today = new Map((data.products || data).filter(canOrder).map((product) => [product._id, enrichLiveProduct(product)]));
      const available = order.items.filter((item) => today.has(item.product));
      // The cart may still hold this order, so top it up instead of doubling it.
      const lines = available
        .map((item) => ({ product: today.get(item.product), qty: item.qty - getItemQty(item.product) }))
        .filter((line) => line.qty > 0);
      const gone = order.items.filter((item) => !today.has(item.product)).map((item) => item.name);
      if (gone.length) toast(`Not available now: ${gone.join(', ')}`, { duration: 5000 });
      if (lines.length) addCombo(lines);
      if (available.length) router.push('/cart');
    } catch {
      toast.error('Could not check today’s products. Please try again.');
    }
    setAdding('');
  }

  // Someone else may use this phone next.
  function leave() {
    signOut();
    leaveAdmin();
    clearWishlist();
    forgetCustomer();
    forgetSentOrder();
  }

  async function removeAccount() {
    if (!window.confirm('Delete your account? Your wishlist and order list will be gone. This can’t be undone.')) return;
    try {
      await accountFetch('', { method: 'DELETE' });
      leave();
      toast.success('Your account is deleted');
      router.replace('/');
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (account === undefined) return <div className="shop-loading"><span>🍦</span>Opening your account…</div>;
  if (!account) {
    return (
      <div className="shop-shell shop-section catalog-empty">
        <h1 className="account-title">You’re signed out</h1>
        <p>Sign in to see your orders and wishlist.</p>
        <Link className="shop-button shop-button-primary" href="/signin">Sign in</Link>
      </div>
    );
  }

  const orders = loaded?.id === id ? loaded.orders : null;
  return (
    <div className="shop-shell shop-section account-page">
      <header className="account-head">
        <div>
          <p className="shop-kicker">My account</p>
          <h1 className="account-title">Hello, {account.name.split(' ')[0]}</h1>
          <p className="account-email">{account.email}{account.phone && ` · ${account.phone}`}</p>
        </div>
        <div className="account-actions">
          {account.adminLink && <Link href="/admin" className="shop-button shop-button-primary"><LockKeyhole size={17} /> Admin</Link>}
          <Link href="/wishlist" className="shop-button shop-button-outline"><Heart size={17} /> Wishlist{wishlist.length > 0 && ` (${wishlist.length})`}</Link>
          <button type="button" onClick={() => { leave(); router.replace('/'); }} className="shop-button shop-button-outline"><LogOut size={17} /> Sign out</button>
        </div>
      </header>

      <h2 className="account-subtitle">My orders</h2>
      {failed && (
        <div role="alert" className="catalog-note">
          <p>We couldn’t load your orders. Please check your internet.</p>
          <button type="button" className="py-2 font-semibold underline" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      )}
      {!orders && !failed && <p role="status" className="catalog-note">Loading your orders… this can take half a minute.</p>}
      {orders?.length === 0 && (
        <div className="catalog-empty">
          <h2>No orders yet</h2>
          <p>Orders you make while signed in show up here.</p>
          <Link className="shop-button shop-button-primary" href="/products">Browse products</Link>
        </div>
      )}
      {orders?.length > 0 && (
        <ul className="account-orders">
          {orders.map((order) => (
            <li key={order._id}>
              <div className="account-order-top">
                <strong>{order.code}</strong>
                <span>{day(order.createdAt)}</span>
                <span className="order-status" data-status={order.status}>{STATUS[order.status]}</span>
              </div>
              <ul className="account-items">
                {order.items.map((item) => <li key={item.product}>{item.qty} × {item.name}{item.pack && <small> {item.pack}</small>}</li>)}
              </ul>
              <div className="account-order-end">
                <strong>{formatPrice(order.total)}</strong>
                <button type="button" disabled={Boolean(adding)} onClick={() => orderAgain(order)} className="shop-button shop-button-primary">
                  <RotateCcw size={16} /> {adding === order._id ? 'Adding…' : 'Order again'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="account-foot"><Link href="/privacy">Privacy</Link><button type="button" onClick={removeAccount}>Delete my account</button></p>
    </div>
  );
}
