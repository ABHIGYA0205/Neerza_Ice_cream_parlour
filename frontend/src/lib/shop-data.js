import { cache } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
const building = process.env.NEXT_PHASE === 'phase-production-build';

// Pages are served from this cached copy, so visitors never wait for the API
// server to wake up. Admin edits clear it through /refresh-shop.
async function load(path) {
  const response = await fetch(`${API}${path}`, {
    next: { revalidate: 60, tags: ['shop'] },
    signal: AbortSignal.timeout(building ? 45000 : 8000),
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

const orNull = (promise) => promise.catch(() => null);

/** Products, categories and removed range items. null when the API is down. */
export const getShop = cache(async () => {
  const [products, categories, range] = await Promise.all([
    orNull(load('/products?limit=500')),
    orNull(load('/categories')),
    orNull(load('/range/hidden')),
  ]);
  if (!products) return null;
  return {
    products: products.products || products,
    categories: categories || [],
    hidden: range?.hidden || [],
  };
});

export const getBanners = cache(async () => (await orNull(load('/banners'))) || []);
