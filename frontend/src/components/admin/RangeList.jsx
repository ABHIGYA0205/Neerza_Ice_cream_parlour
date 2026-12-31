'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductPhoto from '@/components/products/ProductPhoto';
import { catalogDepartments, departmentSlug, getProductPhoto, unlistedRange } from '@/data/catalog';
import { categoryAPI, productAPI, rangeAPI } from '@/lib/api';
import Switch from './Switch';

function SellForm({ product, onSell, onCancel }) {
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [size, setSize] = useState(product.quantity);
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    await onSell(product, { price: Number(price), stock: Number(stock), quantity: size.trim() });
    setSaving(false);
  }

  return (
    <form className="admin-sell" onSubmit={submit}>
      <label>Price ₹<input type="number" inputMode="numeric" min="1" required autoFocus value={price} onChange={(event) => setPrice(event.target.value)} /></label>
      <label>How many<input type="number" inputMode="numeric" min="1" required value={stock} onChange={(event) => setStock(event.target.value)} /></label>
      <label>Pack size<input value={size} onChange={(event) => setSize(event.target.value)} placeholder="e.g. 60 ml" /></label>
      <div>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Adding…' : 'Start selling'}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function RangeList({ products, setProducts, hidden, setHidden, categories, setCategories, query }) {
  const [open, setOpen] = useState('ice-creams');
  const [selling, setSelling] = useState(null);
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
  const items = useMemo(() => unlistedRange(products), [products]);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matching = items.filter((item) => words.every((word) => item.name.toLowerCase().includes(word)));
  const groups = catalogDepartments
    .map((department) => ({ ...department, items: matching.filter((item) => item.category.slug === department.slug) }))
    .filter((department) => department.items.length);

  // Only touch these IDs, so quick taps on other rows are not undone by a late reply.
  const apply = (ids, show) => setHidden((list) => (
    show ? list.filter((id) => !ids.includes(id)) : [...new Set([...list, ...ids])]
  ));

  async function change(ids, show) {
    apply(ids, show);
    try {
      await (show ? rangeAPI.show(ids) : rangeAPI.hide(ids));
      return true;
    } catch {
      apply(ids, !show);
      toast.error('Not saved. Please try again.');
      return false;
    }
  }

  async function changeMany(ids, show, label) {
    if (!(await change(ids, show))) return;
    toast((note) => (
      <span className="admin-undo">{label} {show ? 'shown' : 'removed'}
        <button type="button" onClick={() => { toast.dismiss(note.id); change(ids, !show); }}>Undo</button></span>
    ), { duration: 7000 });
  }

  async function sell(product, values) {
    try {
      const slug = product.category.slug;
      let category = categories.find((entry) => departmentSlug(entry.slug) === slug);
      if (!category) {
        ({ data: category } = await categoryAPI.create({ name: product.category.name }));
        setCategories((list) => [...list, category]);
      }
      const { data } = await productAPI.create({
        ...values,
        name: product.name,
        brand: product.brand,
        description: product.description,
        category: category._id,
        images: product.imageIsRange ? [] : product.images,
        availability: true,
      });
      setProducts((list) => [{ ...data, category }, ...list]);
      setSelling(null);
      toast.success(`${product.name} is now on sale`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add it. Please try again.');
    }
  }

  const visibleIds = items.filter((item) => !hiddenSet.has(item._id)).map((item) => item._id);
  return (
    <>
      <div className="admin-tip">
        <p><strong>{visibleIds.length} of {items.length}</strong> extra Amul products are on your site for customers to request.
          Switch <b>Off</b> what you can’t get. Have it in the shop? Tap <b>Sell</b> and add a price.</p>
        {visibleIds.length > 0
          ? <button type="button" className="btn-secondary" onClick={() => changeMany(visibleIds, false, 'All extra products')}>Remove all</button>
          : <button type="button" className="btn-secondary" onClick={() => changeMany(hidden, true, 'All extra products')}>Show all</button>}
      </div>
      {groups.map((group) => {
        const ids = group.items.map((item) => item._id);
        const shown = ids.filter((id) => !hiddenSet.has(id));
        const expanded = words.length > 0 || open === group.slug;
        return (
          <section className="admin-group" key={group.slug}>
            <div className="admin-group-head">
              <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? '' : group.slug)}>
                <ChevronDown size={18} aria-hidden="true" /> {group.name} <small>{shown.length} of {ids.length} on site</small>
              </button>
              <button type="button" className="admin-bulk" onClick={() => changeMany(shown.length ? shown : ids, !shown.length, group.name)}>
                {shown.length ? 'Remove all' : 'Show all'}
              </button>
            </div>
            {expanded && (
              <ul className="admin-list">
                {group.items.map((item) => {
                  const on = !hiddenSet.has(item._id);
                  return (
                    <li key={item._id} data-off={!on} className="admin-range-row">
                      <div className="admin-thumb"><ProductPhoto photo={getProductPhoto(item)} sizes="64px" grow={1} /></div>
                      <div className="admin-item"><strong>{item.name}</strong><p>{item.quantity || 'Any size'}</p></div>
                      <button type="button" className="admin-sell-button" aria-expanded={selling === item._id}
                        onClick={() => setSelling(selling === item._id ? null : item._id)} aria-label={`Sell ${item.name}`}><IndianRupee size={14} aria-hidden="true" /> Sell</button>
                      <Switch on={on} label={`${item.name} on the site`} onChange={(value) => change([item._id], value)} />
                      {selling === item._id && <SellForm product={item} onSell={sell} onCancel={() => setSelling(null)} />}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
      {!groups.length && <p className="admin-none">Nothing matches that search.</p>}
    </>
  );
}
