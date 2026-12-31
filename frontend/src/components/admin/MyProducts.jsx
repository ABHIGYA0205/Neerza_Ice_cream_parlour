'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Minus, Pencil, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductPhoto from '@/components/products/ProductPhoto';
import { getProductPhoto } from '@/data/catalog';
import { productAPI } from '@/lib/api';
import { formatPrice, getDiscountedPrice } from '@/lib/utils';
import Switch from './Switch';

const filters = [
  ['all', 'All', () => true],
  ['on', 'On', (product) => product.availability],
  ['off', 'Off', (product) => !product.availability],
  ['low', 'Running low', (product) => product.availability && product.stock <= 5],
];

export default function MyProducts({ products, setProducts, query }) {
  const [filter, setFilter] = useState('all');
  const timers = useRef({});
  const matches = filters.find(([key]) => key === filter)[2];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = products.filter((product) => matches(product) && words.every((word) => product.name.toLowerCase().includes(word)));

  const patch = (id, values) => setProducts((list) => list.map((item) => (item._id === id ? { ...item, ...values } : item)));

  async function toggle(product, availability) {
    patch(product._id, { availability });
    try {
      const { data } = await productAPI.setAvailability([product._id], availability);
      const saved = data.products[0];
      patch(product._id, { availability: saved.availability, stock: saved.stock });
      toast.success(availability ? `${product.name} is on the site` : `${product.name} is hidden from customers`);
    } catch {
      patch(product._id, { availability: product.availability });
      toast.error('Not saved. Please try again.');
    }
  }

  // Wait for a pause in tapping, then save once.
  function setStock(product, value) {
    const stock = Math.min(9999, Math.max(0, Math.floor(Number(value)) || 0));
    patch(product._id, { stock });
    const pending = timers.current[product._id];
    const before = pending ? pending.before : product.stock;
    clearTimeout(pending?.timer);
    const timer = setTimeout(async () => {
      delete timers.current[product._id];
      try {
        await productAPI.bulkStock([{ id: product._id, stock }]);
        toast.success(`${product.name}: ${stock} in stock`);
      } catch {
        patch(product._id, { stock: before });
        toast.error('Stock not saved. Please try again.');
      }
    }, 800);
    timers.current[product._id] = { timer, before };
  }

  return (
    <>
      <div className="admin-chips" role="group" aria-label="Filter products">
        {filters.map(([key, label, test]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <small>{products.filter(test).length}</small></button>
        ))}
      </div>
      <ul className="admin-list">
        {shown.map((product) => (
          <li key={product._id} data-off={!product.availability}>
            <div className="admin-thumb"><ProductPhoto photo={getProductPhoto(product)} sizes="64px" grow={1} /></div>
            <div className="admin-item">
              <strong>{product.name}</strong>
              <p>{formatPrice(getDiscountedPrice(product.price, product.discount))}{product.quantity && ` · ${product.quantity}`}
                <Link href={`/admin/products/${product._id}`} aria-label={`Edit ${product.name}`}><Pencil size={13} aria-hidden="true" /> Edit</Link></p>
            </div>
            <div className="admin-stock" data-low={product.stock <= 5}>
              <button type="button" aria-label={`One less ${product.name}`} disabled={product.stock <= 0} onClick={() => setStock(product, product.stock - 1)}><Minus size={16} /></button>
              <input type="number" inputMode="numeric" min="0" aria-label={`${product.name} stock`} value={product.stock}
                onFocus={(event) => event.target.select()} onChange={(event) => setStock(product, event.target.value)} />
              <button type="button" aria-label={`One more ${product.name}`} onClick={() => setStock(product, product.stock + 1)}><Plus size={16} /></button>
            </div>
            <Switch on={product.availability} label={`${product.name} on the site`} onChange={(value) => toggle(product, value)} />
          </li>
        ))}
      </ul>
      {!shown.length && <p className="admin-none">No products here.</p>}
    </>
  );
}
