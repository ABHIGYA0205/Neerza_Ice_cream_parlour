import { session } from './account';
import { getDiscountedPrice } from './utils';

const KEY = 'neerza-order';
const HOUR = 60 * 60 * 1000;

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function write(value) {
  try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { /* Private browsing can refuse storage. */ }
}

/** Prepares an order for the shop. Pressing the button again for the same cart keeps the same order. */
export function startOrder(cartItems, customerName, phone) {
  const items = cartItems.map((item) => ({ id: item._id, qty: item.qty }));
  const same = JSON.stringify([items, customerName, phone]);
  const last = read();
  if (last?.same === same && Date.now() - last.at < 2 * HOUR) return last;
  const key = crypto.randomUUID();
  const order = {
    same,
    at: Date.now(),
    account: session()?.customer.id,
    code: key.slice(0, 5).toUpperCase(),
    body: {
      key,
      items,
      customerName,
      phone,
      shownTotal: cartItems.reduce((sum, item) => sum + getDiscountedPrice(item.price, item.discount) * item.qty, 0),
    },
  };
  write(order);
  return order;
}

/**
 * Sends the order to the shop's own list. The server may be asleep, so an order
 * that didn't get through is tried again on the next page. The server saves each
 * key once, so sending twice is safe.
 */
export async function sendOrder(order = read()) {
  if (!order?.body || order.sent || Date.now() - order.at > 12 * HOUR) return;
  // Only the person who made the order may have it in their account.
  const login = session();
  const mine = login && login.customer.id === order.account;
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(mine && { Authorization: `Bearer ${login.token}` }) },
      body: JSON.stringify(order.body),
      keepalive: true, // Phones switch to WhatsApp while this is on its way.
    });
    // A refusal won't change by asking again. The WhatsApp message still reaches the shop.
    if (response.ok || response.status === 400) {
      if (read()?.body?.key === order.body.key) write({ ...order, sent: true });
    }
  } catch {
    // Offline. It stays saved for the next try.
  }
}

/** Clears the saved copy, which holds a name and number, unless the shop still has to get it. */
export function forgetSentOrder() {
  if (read()?.sent) forgetOrder();
}

export function forgetOrder() {
  try { localStorage.removeItem(KEY); } catch { /* Nothing to forget. */ }
}
