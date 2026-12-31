'use client';

import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';

// Phones only: keeps the total and the way to the cart within reach.
export default function CartBar() {
  const { totalItems, totalPrice } = useCart();
  if (!totalItems) return null;
  return (
    <div className="cart-bar">
      <Link href="/cart">
        <ShoppingBag size={20} aria-hidden="true" />
        <span key={totalItems}>{totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatPrice(totalPrice)}</span>
        <strong>View cart <ArrowRight size={17} aria-hidden="true" /></strong>
      </Link>
    </div>
  );
}
