'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import MyProducts from '@/components/admin/MyProducts';
import RangeList from '@/components/admin/RangeList';
import { categoryAPI, productAPI, rangeAPI } from '@/lib/api';

export default function AdminSwitchPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [hidden, setHidden] = useState([]);
  const [tab, setTab] = useState('mine');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([productAPI.getAll({ limit: 500 }), categoryAPI.getAll(), rangeAPI.getHidden()])
      .then(([items, groups, range]) => {
        if (!active) return;
        setProducts(items.data.products || items.data);
        setCategories(groups.data);
        setHidden(range.data.hidden);
        setStatus('ready');
      })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [attempt]);

  return (
    <div className="page-enter">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-heading)]">On / Off</h1>
          <p className="text-sm text-text-secondary">Switch a product off and customers stop seeing it. It saves by itself.</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary flex items-center gap-1.5 text-sm shrink-0"><Plus size={16} /> Add</Link>
      </div>
      <div className="admin-tabs" role="group" aria-label="Product lists">
        <button type="button" aria-pressed={tab === 'mine'} onClick={() => setTab('mine')}>My products</button>
        <button type="button" aria-pressed={tab === 'range'} onClick={() => setTab('range')}>More Amul products</button>
      </div>
      <div className="admin-search">
        <Search size={18} aria-hidden="true" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a product" aria-label="Find a product" />
      </div>

      {status === 'loading' && <div role="status" aria-label="Loading products">{[1, 2, 3, 4].map((key) => <div key={key} className="skeleton h-20 rounded-2xl mb-3" />)}</div>}
      {status === 'error' && (
        <div className="admin-none" role="alert">
          <p>The shop server is not answering. It may be waking up.</p>
          <button type="button" className="btn-primary mt-3" onClick={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>Try again</button>
        </div>
      )}
      {status === 'ready' && (tab === 'mine'
        ? <MyProducts products={products} setProducts={setProducts} query={query} />
        : <RangeList {...{ products, setProducts, hidden, setHidden, categories, setCategories, query }} />)}
    </div>
  );
}
