/**
 * Format price in INR
 */
export function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Calculate discounted price
 */
export function getDiscountedPrice(price, discount) {
  if (!discount || discount === 0) return price;
  return Math.round(price * (1 - discount / 100));
}

/** The most of one product a single order can hold. The server has the same limit. */
export const MAX_QTY = 99;

/** On the site or switched off, for admin lists. */
export function getStatus(availability) {
  return availability ? { label: 'On', className: 'badge-on' } : { label: 'Off', className: 'badge-off' };
}

/**
 * Truncate text
 */
export function truncate(str, length = 50) {
  if (!str) return '';
  return str.length > length ? `${str.substring(0, length)}...` : str;
}

/**
 * Generate unique session ID
 */
export function getSessionId() {
  if (typeof window === 'undefined') return '';
  let sessionId = sessionStorage.getItem('sessionId');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('sessionId', sessionId);
  }
  return sessionId;
}
