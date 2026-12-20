'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Search, X } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { productAPI, categoryAPI } from '@/lib/api';
import { canOrder, catalogDepartments, combineCatalog, iceCreamFormats, rangeProducts } from '@/data/catalog';
import { whatsappLink } from '@/lib/whatsapp';

const PAGE_SIZE = 24;
const sorts = [
  ['recommended', 'Recommended'],
  ['newest', 'Newest first'],
  ['popular', 'Most popular'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name: A to Z'],
];

export default function ProductsPage() {
  return <Suspense fallback={<div className="shop-shell shop-section" role="status">Loading the catalog…</div>}><ProductsRoute /></Suspense>;
}

function ProductsRoute() {
  const params = useSearchParams();
  return <ProductsContent key={params.toString()} params={params} />;
}

function ProductsContent({ params }) {
  const [query, setQuery] = useState(params.get('search') === 'true' ? '' : params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [format, setFormat] = useState(params.get('format') || '');
  const [sort, setSort] = useState(sorts.some(([value]) => value === params.get('sort')) ? params.get('sort') : 'recommended');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [products, setProducts] = useState(rangeProducts);
  const [categories, setCategories] = useState(catalogDepartments);
  const [inventoryStatus, setInventoryStatus] = useState('loading');
  const searchInput = useRef(null);

  useEffect(() => {
    if (params.get('search') === 'true') searchInput.current?.focus();
  }, [params]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      productAPI.getAll({ limit: 500 }),
      categoryAPI.getAll(),
    ]).then(([inventory, departments]) => {
      if (!active) return;
      if (inventory.status === 'fulfilled') {
        const result = inventory.value.data;
        setProducts(combineCatalog(result.products || result));
        setInventoryStatus('ready');
      } else {
        setInventoryStatus('unavailable');
      }
      if (departments.status === 'fulfilled') {
        const result = departments.value.data;
        const known = new Set(catalogDepartments.map((department) => department.slug));
        setCategories([...catalogDepartments, ...(result.categories || result).filter((department) => !known.has(department.slug))]);
      }
    });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const result = products.filter((product) => {
      const terms = [product.name, product.alias, product.description, product.category?.name, product.format].filter(Boolean).join(' ').toLowerCase();
      return words.every((word) => terms.includes(word)) &&
        (!category || product.category?.slug === category) &&
        (!format || product.format === format) &&
        (!onlyAvailable || canOrder(product));
    });
    if (sort === 'name') return result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'popular') return result.sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0));
    if (sort === 'price_asc' || sort === 'price_desc') {
      const direction = sort === 'price_asc' ? 1 : -1;
      return result.sort((a, b) => Number(a.rangeOnly ?? false) - Number(b.rangeOnly ?? false) ||
        (Number.isFinite(a.price) && Number.isFinite(b.price) ? direction * (a.price - b.price) : 0));
    }
    if (sort === 'newest') {
      return result.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
    }
    return result.sort((a, b) => Number(canOrder(b)) - Number(canOrder(a)));
  }, [products, query, category, format, sort, onlyAvailable]);

  function chooseCategory(slug) {
    setCategory(slug);
    setFormat('');
    setLimit(PAGE_SIZE);
  }

  function reset() {
    chooseCategory('');
    setQuery('');
    setOnlyAvailable(false);
    setSort('recommended');
  }

  const selectedDepartment = categories.find((department) => department.slug === category);
  return (
    <div className="shop-shell shop-section catalog-page">
      <div className="catalog-heading">
        <p className="shop-kicker"><Link href="/">Neerza</Link> / Catalog</p>
        <h1>{selectedDepartment?.name || 'Explore the Amul range.'}</h1>
        <p>Browse ice creams, dairy and pantry favourites. For items marked “Ask for availability,” message the shop for pickup stock and price.</p>
      </div>
      <div className="catalog-tools">
        <div className="catalog-search">
          <Search size={21} aria-hidden="true" />
          <input ref={searchInput} type="search" value={query} id="products-search-input"
            onChange={(event) => { setQuery(event.target.value); setLimit(PAGE_SIZE); }}
            aria-label="Search products" placeholder="Try kulfi, Taaza or paneer" />
          {query && <button type="button" onClick={() => { setQuery(''); setLimit(PAGE_SIZE); searchInput.current?.focus(); }} aria-label="Clear search"><X size={20} /></button>}
        </div>
        <label className="catalog-select catalog-category-select">
          <span>Category</span>
          <select value={category} onChange={(event) => chooseCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((department) => <option value={department.slug} key={department.slug}>{department.name}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
      </div>
      <div className="catalog-departments" role="group" aria-label="Catalog categories">
        <button type="button" aria-pressed={!category} onClick={() => chooseCategory('')}>All products</button>
        {categories.map((department) => (
          <button type="button" key={department.slug} aria-pressed={category === department.slug} onClick={() => chooseCategory(department.slug)}>{department.name}</button>
        ))}
      </div>
      {category === 'ice-creams' && (
        <div className="catalog-formats" role="group" aria-label="Ice cream styles">
          {[['', 'Any style'], ...iceCreamFormats].map(([value, label]) =>
            <button type="button" key={value} aria-pressed={format === value}
              onClick={() => { setFormat(value); setLimit(PAGE_SIZE); }}>{label}</button>
          )}
        </div>
      )}
      <div className="catalog-results">
        <p role="status">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}{inventoryStatus === 'loading' && ' · Checking shop inventory'}</p>
        <label className="catalog-available"><input type="checkbox" checked={onlyAvailable} onChange={(event) => { setOnlyAvailable(event.target.checked); setLimit(PAGE_SIZE); }} /> In stock</label>
        <label className="catalog-select">
          <span>Sort by</span>
          <select aria-label="Sort products" value={sort} onChange={(event) => { setSort(event.target.value); setLimit(PAGE_SIZE); }}>
            {sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
      </div>
      {inventoryStatus === 'unavailable' && <p className="catalog-note">Live stock is temporarily unavailable. You can still browse and ask the shop on WhatsApp.</p>}
      {filtered.length ? (
        <>
          <div className="shop-product-grid shop-scroll-grid" id="catalog-results">
            {filtered.slice(0, limit).map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
          {limit < filtered.length && <div className="catalog-more"><button type="button" className="shop-button shop-button-outline" aria-controls="catalog-results" onClick={() => setLimit((current) => current + PAGE_SIZE)}>Show more products</button></div>}
        </>
      ) : (
        <div className="catalog-empty">
          <h2>No matching products</h2>
          <p>Try a different search or ask the shop about a specific item.</p>
          <button className="shop-button shop-button-outline" type="button" onClick={reset}>Clear filters</button>
        </div>
      )}
      <div className="catalog-help">
        <p>Looking for a different Amul product or pack size?</p>
        <a href={whatsappLink('Hi Neerza! I’m looking for an Amul product for pickup. Could you help?')} target="_blank" rel="noopener noreferrer">Ask the shop on WhatsApp</a>
      </div>
    </div>
  );
}
