const KEY = 'neerza-customer';

// Remembers the visitor's own name and number on their own device.
export function savedCustomer() {
  try {
    return { name: '', phone: '', ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { name: '', phone: '' };
  }
}

export function saveCustomer(name, phone) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ name, phone }));
  } catch {
    // Private browsing can refuse storage. The form still works.
  }
}

export function forgetCustomer() {
  try { localStorage.removeItem(KEY); } catch { /* Nothing to forget. */ }
}

export const cleanPhone = (value) => value.replace(/[\s().-]/g, '');
export const validPhone = (value) => /^\+?\d{10,15}$/.test(value);
