import { useSyncExternalStore } from 'react';

const KEY = 'neerza-account';
const CHANGED = 'neerza-account-changed';
let raw;
let value = null;

/** { token, customer } while someone is signed in on this device, or null. */
export function session() {
  let next = null;
  try { next = localStorage.getItem(KEY); } catch { /* Private browsing can refuse storage. */ }
  if (next !== raw) {
    raw = next;
    try { value = JSON.parse(next); } catch { value = null; }
  }
  return value;
}

function saveSession(next) {
  if (next) localStorage.setItem(KEY, JSON.stringify(next));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** The signed-in customer, null for a guest, or undefined until the browser has been checked. */
export const useAccount = () => useSyncExternalStore(subscribe, () => session()?.customer ?? null, () => undefined);

/** Calls the account API. The server may be asleep, so this waits a good while. */
export async function accountFetch(path, { method = 'GET', body } = {}) {
  const token = session()?.token;
  const response = await fetch(`/api/account${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(50000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // The login ended. Don't sign out someone who signed in meanwhile.
    if (response.status === 401 && token && session()?.token === token) saveSession(null);
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}

export async function signIn(credential) {
  saveSession(await accountFetch('/google', { method: 'POST', body: { credential } }));
}

export function updateCustomer(customer) {
  const current = session();
  if (current?.customer.id === customer.id && JSON.stringify(current.customer) !== JSON.stringify(customer)) {
    saveSession({ ...current, customer });
  }
}

export const signOut = () => saveSession(null);
