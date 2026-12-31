'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, PackageSearch, Search, X } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { useShop } from '@/lib/use-shop';
import { canOrder, catalogDepartments, combineCatalog, departmentSlug, iceCreamFormats, rangeProducts } from '@/data/catalog';
import { getDiscountedPrice } from '@/lib/utils';

const PAGE_SIZE = 12;
const sorts = [
  ['recommended', 'Recommended'],
  ['newest', 'Newest first'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name: A to Z'],
];
const knownDepartments = new Set(catalogDepartments.map((department) => department.slug));
const price = (product) => getDiscountedPrice(product.price, product.discount);
const compare = {
  recommended: (a, b) => Number(canOrder(b)) - Number(canOrder(a)),
  newest: (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
  price_asc: (a, b) => price(a) - price(b),
  price_desc: (a, b) => price(b) - price(a),
  name: (a, b) => a.name.localeCompare(b.name),
};

export default function Catalog({ filters, initialShop }) {
  const { shop, status } = useShop(initialShop);
  const [query, setQuery] = useState(filters.search === 'true' ? '' : filters.search);
  const [category, setCategory] = useState(departmentSlug(filters.category));
  const [format, setFormat] = useState(filters.format);
  const [sort, setSort] = useState(compare[filters.sort] ? filters.sort : 'recommended');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const searchInput = useRef(null);
  const chips = useRef(null);

  useEffect(() => {
    if (filters.search === 'true') searchInput.current?.focus();
  }, [filters.search]);

  // On phones the chips scroll sideways, so keep the chosen one in view.
  useEffect(() => {
    const row = chips.current;
    const chosen = row?.querySelector('[aria-pressed="true"]');
    if (chosen) row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  }, [category]);

  const products = useMemo(
    () => (shop ? combineCatalog(shop.products, shop.hidden) : rangeProducts),
    [shop]
  );

  // Only offer categories that have something in them.
  const categories = useMemo(() => {
    const filled = new Set(products.map((product) => product.category?.slug));
    const extra = (shop?.categories || []).filter((entry) => !knownDepartments.has(departmentSlug(entry.slug)));
    return [...catalogDepartments, ...extra].filter((entry) => filled.has(entry.slug));
  }, [products, shop]);

  const { inShop, onRequest } = useMemo(() => {
    const words = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const found = products.filter((product) => {
      const terms = [product.name, product.alias, product.description, product.category?.name, product.format]
        .filter(Boolean).join(' ').toLowerCase();
      return words.every((word) => terms.includes(word)) &&
        (!category || product.category?.slug === category) &&
        (!format || product.format === format);
    });
    return {
      inShop: found.filter((product) => !product.rangeOnly).sort(compare[sort]),
      // Items with their own photo first
      onRequest: found.filter((product) => product.rangeOnly)
        .sort((a, b) => Number(a.imageIsRange) - Number(b.imageIsRange)),
    };
  }, [products, query, category, format, sort]);

  function chooseCategory(slug) {
    setCategory(slug);
    setFormat('');
    setLimit(PAGE_SIZE);
  }

  function search(value) {
    setQuery(value);
    setLimit(PAGE_SIZE);
  }

  const selected = categories.find((entry) => entry.slug === category);
  const requestHref = query.trim() ? `/request?item=${encodeURIComponent(query.trim())}` : '/request';
  return (
    <div className="shop-shell shop-section catalog-page">
      <div className="catalog-heading">
        <p className="shop-kicker"><Link href="/">Neerza</Link> / Products</p>
        <h1>{selected?.name || 'What’s in the shop.'}</h1>
        <p>Add what’s on the shelf to your cart and pick it up. Want something else? Tap “Request” and we’ll check for you.</p>
      </div>
      <div className="catalog-tools">
        <div className="catalog-search">
          <Search size={21} aria-hidden="true" />
          <input ref={searchInput} type="search" value={query} id="products-search-input" enterKeyHint="search"
            onChange={(event) => search(event.target.value)}
            aria-label="Search products" placeholder="Try kulfi, Taaza or paneer" />
          {query && <button type="button" onClick={() => { search(''); searchInput.current?.focus(); }} aria-label="Clear search"><X size={20} /></button>}
        </div>
      </div>
      <div ref={chips} className="catalog-departments hide-scrollbar" role="group" aria-label="Categories">
        <button type="button" aria-pressed={!category} onClick={() => chooseCategory('')}>All</button>
        {categories.map((department) => (
          <button type="button" key={department.slug} aria-pressed={category === department.slug} onClick={() => chooseCategory(department.slug)}>{department.name}</button>
        ))}
      </div>
      {category === 'ice-creams' && (
        <div className="catalog-formats hide-scrollbar" role="group" aria-label="Ice cream styles">
          {[['', 'Any style'], ...iceCreamFormats].map(([value, label]) =>
            <button type="button" key={value} aria-pressed={format === value}
              onClick={() => { setFormat(value); setLimit(PAGE_SIZE); }}>{label}</button>
          )}
        </div>
      )}

      {status === 'unavailable' && <p className="catalog-note">We can’t load today’s products right now. You can still request a product or message us on WhatsApp.</p>}
      {status === 'loading' && (
        <section aria-label="Loading products" role="status">
          <div className="catalog-results"><h2>In the shop now</h2></div>
          <div className="shop-product-grid">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton aspect-[.8] rounded-[20px]" />)}
          </div>
        </section>
      )}

      {inShop.length > 0 && (
        <section aria-labelledby="in-shop-title">
          <div className="catalog-results">
            <h2 id="in-shop-title">In the shop now <small role="status">{inShop.length}</small></h2>
            {inShop.length > 1 && <label className="catalog-select">
              <span>Sort by</span>
              <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
                {sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </label>}
          </div>
          <div className="shop-product-grid catalog-pop" key={`${category}-${format}`}>
            {inShop.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        </section>
      )}

      {onRequest.length > 0 && (
        <section aria-labelledby="request-title" className="catalog-request-group">
          <div className="catalog-results">
            <div>
              <h2 id="request-title">Ask us for these <small>{onRequest.length}</small></h2>
              <p>Not on our online shelf. Send a request and we’ll tell you if we can get it.</p>
            </div>
          </div>
          <div className="shop-product-grid shop-scroll-grid" id="catalog-request-results">
            {onRequest.slice(0, limit).map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
          {limit < onRequest.length && (
            <div className="catalog-more">
              <button type="button" className="shop-button shop-button-outline" aria-controls="catalog-request-results"
                onClick={() => setLimit((current) => current + PAGE_SIZE * 2)}>Show more</button>
            </div>
          )}
        </section>
      )}

      {!inShop.length && !onRequest.length && status !== 'loading' && (
        <div className="catalog-empty">
          <h2>{query.trim() ? `We couldn’t find “${query.trim()}”` : 'Nothing here right now'}</h2>
          <p>Tell us what you want and we’ll check if we can get it for you.</p>
          <div className="hero-actions justify-center">
            <Link className="shop-button shop-button-primary" href={requestHref}><PackageSearch size={18} aria-hidden="true" /> Request it</Link>
            <button className="shop-button shop-button-outline" type="button" onClick={() => { chooseCategory(''); search(''); }}>See everything</button>
          </div>
        </div>
      )}

      {(inShop.length > 0 || onRequest.length > 0) && (
        <div className="catalog-help">
          <p><strong>Can’t find what you want?</strong> Ask for any product, flavour or pack size.</p>
          <Link className="shop-button shop-button-primary" href={requestHref}><PackageSearch size={18} aria-hidden="true" /> Request a product</Link>
        </div>
      )}
    </div>
  );
}
