import { getDiscountedPrice } from './utils.js';

export function unitPrice(product) {
  return getDiscountedPrice(product.price, product.discount);
}

// Both lists contain orderable ice cream only. Missing IDs are no longer available.
export function reviewCombo(selection, amounts, fresh, quantityInCart) {
  const lines = [];
  const revised = {};
  let changed = false;
  for (const previous of selection) {
    const id = previous._id;
    const product = fresh.find((item) => item._id === id);
    if (!product) {
      changed = true;
      continue;
    }
    const remaining = Math.max(0, product.stock - quantityInCart(id));
    const qty = Math.min(remaining, amounts[id]);
    if (qty !== amounts[id] || unitPrice(product) !== unitPrice(previous)) changed = true;
    if (qty > 0) {
      revised[id] = qty;
      lines.push({ product, qty });
    }
  }
  return { changed, revised, lines };
}

// Commit all lines together and keep the latest price and stock for matching IDs.
export function mergeCombo(items, lines) {
  const cart = new Map(items.map((item) => [item._id, item]));
  for (const { product, qty } of lines) {
    const total = (cart.get(product._id)?.qty || 0) + qty;
    if (!Number.isInteger(qty) || qty < 1 || total > product.stock) return items;
    cart.set(product._id, { ...product, qty: total });
  }
  return [...cart.values()];
}
