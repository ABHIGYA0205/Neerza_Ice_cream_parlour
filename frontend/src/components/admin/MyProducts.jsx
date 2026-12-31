'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pencil } from 'lucide-react';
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
];

export default function MyProducts({ products, setProducts, query }) {
  const [filter, setFilter] = useState('all');
  const matches = filters.find(([key]) => key === filter)[2];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = products.filter((product) => matches(product) && words.every((word) => product.name.toLowerCase().includes(word)));

  const patch = (id, values) => setProducts((list) => list.map((item) => (item._id === id ? { ...item, ...values } : item)));

  async function toggle(product, availability) {
    patch(product._id, { availability });
    try {
      await productAPI.setAvailability([product._id], availability);
      toast.success(availability ? `${product.name} is on the site` : `${product.name} is hidden from customers`);
    } catch {
      patch(product._id, { availability: product.availability });
      toast.error('Not saved. Please try again.');
    }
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
            <Switch on={product.availability} label={`${product.name} on the site`} onChange={(value) => toggle(product, value)} />
          </li>
        ))}
      </ul>
      {!shown.length && <p className="admin-none">No products here.</p>}
    </>
  );
}
