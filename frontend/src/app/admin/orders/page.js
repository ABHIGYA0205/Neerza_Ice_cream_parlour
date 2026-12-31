'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, MessageCircle, PackageCheck, Phone, RotateCcw, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderAPI } from '@/lib/api';
import { customerChatLink } from '@/lib/whatsapp';
import { formatPrice } from '@/lib/utils';

const tabs = [['new', 'New'], ['ready', 'Ready'], ['done', 'Done'], ['cancelled', 'Cancelled']];

const nothing = {
  new: 'No new orders right now.',
  ready: 'No orders are waiting for pickup.',
  done: 'Orders show here after pickup.',
  cancelled: 'No cancelled orders.',
};

function chatLink({ phone, customerName, code, status }) {
  const news = {
    new: `we got your order ${code}. `,
    ready: `your order ${code} is ready for pickup.`,
    done: `thank you for your order ${code}!`,
    cancelled: `sorry, we can’t complete your order ${code}.`,
  };
  return customerChatLink(phone, `Hi ${customerName}, this is Neerza Amul Ice Cream Parlour: ${news[status]}`);
}

const when = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(date));
const count = (number) => `${number} order${number === 1 ? '' : 's'}`;

export default function AdminOrdersPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('new');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState('');

  const load = useCallback(() => orderAPI.getAll()
    .then((response) => { setData(response.data); setFailed(false); })
    .catch(() => setFailed(true)), []);

  // New orders appear by themselves while the page is open.
  useEffect(() => {
    load();
    const timer = setInterval(load, 45000);
    return () => clearInterval(timer);
  }, [load]);

  async function change(order, action, message) {
    setBusy(order._id);
    try {
      await action();
      toast.success(message);
      await load();
      window.dispatchEvent(new Event('waiting-changed'));
    } catch {
      toast.error('Not saved. Please try again.');
    } finally {
      setBusy('');
    }
  }
  const move = (order, status, message) => change(order, () => orderAPI.setStatus(order._id, status), message);
  const remove = (order) => {
    if (confirm(`Delete order ${order.code} from ${order.customerName}? This cannot be undone.`)) {
      change(order, () => orderAPI.delete(order._id), 'Order deleted');
    }
  };

  const orders = data?.orders || [];
  const shown = orders.filter((order) => order.status === tab);

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold font-[family-name:var(--font-heading)]">Orders</h1>
      <p className="text-sm text-text-secondary mb-4">
        Stock goes down when you tap Ready. <Link href="/admin/alerts" className="font-semibold underline">Get orders on your phone</Link>
      </p>
      {data && (
        <div className="admin-sales">
          <div>Today<strong>{formatPrice(data.today.total)}</strong>{count(data.today.orders)} picked up</div>
          <div>Last 7 days<strong>{formatPrice(data.week.total)}</strong>{count(data.week.orders)} picked up</div>
          <div>Best sellers, last 30 days
            {data.best.length
              ? <ol>{data.best.map((item) => <li key={item._id}>{item.name} <b>× {item.sold}</b></li>)}</ol>
              : <p className="mt-1">Shows here after your first pickup.</p>}
          </div>
        </div>
      )}
      <div className="admin-tabs" role="group" aria-label="Order status">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label} <small>{orders.filter((order) => order.status === key).length}</small></button>
        ))}
      </div>
      {!data && !failed && <div role="status" aria-label="Loading orders">{[1, 2, 3].map((key) => <div key={key} className="skeleton h-28 rounded-2xl mb-3" />)}</div>}
      {failed && (
        <div className="admin-none" role="alert">
          <p>The shop server is not answering. It may be waking up.</p>
          <button type="button" className="btn-primary mt-3" onClick={() => { setFailed(false); load(); }}>Try again</button>
        </div>
      )}
      {data && !shown.length && <p className="admin-none">{nothing[tab]}</p>}
      <ul className="admin-requests">
        {shown.map((order) => (
          <li key={order._id} aria-busy={busy === order._id}>
            <div className="admin-request-main">
              <h2>{order.customerName} · {formatPrice(order.total)}</h2>
              <p>{order.code} · {order.phone} · {when(order.createdAt)}</p>
              {order.shownTotal !== undefined && order.shownTotal !== order.total &&
                <p className="admin-popular">Their cart said {formatPrice(order.shownTotal)}. Tell them the new price.</p>}
              <ul className="admin-order-items">
                {order.items.map((item) => <li key={item.product}><b>{item.qty} ×</b> {item.name}{item.pack && ` (${item.pack})`}</li>)}
              </ul>
            </div>
            <div className="admin-request-actions">
              <a href={`tel:${order.phone}`}><Phone size={16} aria-hidden="true" /> Call</a>
              <a href={chatLink(order)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>
              {order.status === 'new' && <button type="button" data-tone="good" disabled={busy === order._id} onClick={() => move(order, 'ready', 'Marked ready')}><PackageCheck size={16} aria-hidden="true" /> Ready</button>}
              {order.status === 'ready' && <button type="button" data-tone="good" disabled={busy === order._id} onClick={() => move(order, 'done', 'Picked up')}><Check size={16} aria-hidden="true" /> Picked up</button>}
              {['new', 'ready'].includes(order.status) && <button type="button" disabled={busy === order._id} onClick={() => move(order, 'cancelled', 'Order cancelled')}><X size={16} aria-hidden="true" /> Cancel</button>}
              {['done', 'cancelled'].includes(order.status) && (
                <>
                  <button type="button" disabled={busy === order._id} onClick={() => move(order, order.status === 'done' ? 'ready' : 'new', 'Moved back')}><RotateCcw size={16} aria-hidden="true" /> Move back</button>
                  <button type="button" disabled={busy === order._id} onClick={() => remove(order)}><Trash2 size={16} aria-hidden="true" /> Delete</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
