'use client';

import { useEffect, useState } from 'react';
import { categoryAPI, productAPI, rangeAPI } from './api';

/**
 * Starts from the server's cached copy, then quietly checks for changes.
 * status: 'loading' (nothing to show yet), 'cached', 'live' or 'unavailable'.
 */
export function useShop(initial) {
  const [shop, setShop] = useState(initial);
  const [status, setStatus] = useState(initial ? 'cached' : 'loading');

  useEffect(() => {
    let active = true;
    Promise.allSettled([productAPI.getAll({ limit: 500 }), categoryAPI.getAll(), rangeAPI.getHidden()])
      .then(([products, categories, range]) => {
        if (!active) return;
        if (products.status !== 'fulfilled') {
          setStatus((current) => (current === 'loading' ? 'unavailable' : current));
          return;
        }
        setShop((current) => ({
          products: products.value.data.products || products.value.data,
          categories: categories.value?.data || current?.categories || [],
          hidden: range.value?.data?.hidden || current?.hidden || [],
        }));
        setStatus('live');
      });
    return () => { active = false; };
  }, []);

  return { shop, status };
}
