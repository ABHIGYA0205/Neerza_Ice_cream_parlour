import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeCombo, reviewCombo, unitPrice } from './combo.js';

const cone = { _id: 'cone', price: 45, stock: 6 };
const cup = { _id: 'cup', price: 35, stock: 3 };
const selection = [cone, cup];
const amounts = { cone: 2, cup: 1 };

test('merges repeated products at current prices without changing other items', () => {
  const cart = [{ ...cone, price: 40, qty: 1 }, { _id: 'milk', qty: 1 }];
  const review = reviewCombo(selection, amounts, selection, (id) => id === 'cone' ? 1 : 0);
  assert.equal(review.changed, false);
  assert.deepEqual(mergeCombo(cart, review.lines), [
    { ...cone, qty: 3 }, cart[1], { ...cup, qty: 1 },
  ]);
  assert.equal(cart[0].qty, 1);
});

test('removes sold out items and accounts for the cart when stock falls', () => {
  const review = reviewCombo(selection, amounts, [{ ...cone, stock: 2 }], () => 1);
  assert.equal(review.changed, true);
  assert.deepEqual(review.revised, { cone: 1 });
  assert.deepEqual(reviewCombo(selection, amounts, [], () => 0).lines, []);
});

test('requires another review if the price or discount changes', () => {
  const sale = { ...cup, discount: 10 };
  assert.equal(unitPrice(sale), 32);
  assert.equal(reviewCombo(selection, amounts, [cone, sale], () => 0).changed, true);
  assert.equal(reviewCombo(selection, amounts, [{ ...cone, price: 50 }, cup], () => 0).changed, true);
});

test('rejects the entire batch when a later line exceeds stock', () => {
  const cart = [{ ...cup, qty: 3 }];
  const result = mergeCombo(cart, [{ product: cone, qty: 1 }, { product: cup, qty: 1 }]);
  assert.equal(result, cart);
});
