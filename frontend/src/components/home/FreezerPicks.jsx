'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MoveUpRight } from 'lucide-react';
import { productAPI } from '@/lib/api';
import { canOrder, enrichLiveProduct, rangeProducts } from '@/data/catalog';
import ComboBuilder from './ComboBuilder';
import ProductCard from '@/components/products/ProductCard';

const picks = ['range-ice-creams-pista-kulfi', 'range-ice-creams-chocolate-brownie-cup', 'range-ice-creams-blackcurrant-tricone', 'range-ice-creams-tru-tender-coconut-ice-cream-tub'];
const rangePicks = picks.map((id) => rangeProducts.find((product) => product._id === id));

const iceCreamOnly = (products) => products
    .filter((product) => product.category?.slug === 'ice-creams' && canOrder(product))
    .sort((a, b) => Number(Boolean(b.isFeatured || b.isBestSeller)) - Number(Boolean(a.isFeatured || a.isBestSeller)))
    .map(enrichLiveProduct);

async function fetchIceCream() {
  const { data } = await productAPI.getAll({ availability: true, limit: 500 }, { timeout: 40000 });
  return iceCreamOnly(data.products || data);
}

export default function FreezerPicks({ initialShop }) {
  // null means we do not know yet. Start from the server's cached copy when there is one.
  const [products, setProducts] = useState(() => (initialShop ? iceCreamOnly(initialShop.products) : null));
  const [attempt, setAttempt] = useState(0);
  const live = Boolean(products?.length);

  useEffect(() => {
    let active = true;
    fetchIceCream()
      .then((items) => { if (active) setProducts(items); })
      .catch(() => { if (active) setProducts((current) => current || []); });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setProducts(null);
    setAttempt((value) => value + 1);
  }

  return (
    <>
      <ComboBuilder products={products} retry={retry} fetchIceCream={fetchIceCream} onRefresh={setProducts} />
      <section className="shop-shell shop-section freezer-picks" aria-labelledby="freezer-title">
        <div className="shop-section-heading shop-scroll-reveal">
          <div>
            <p className="shop-kicker">Ice cream counter</p>
            <h2 id="freezer-title">{live ? 'In the freezer today' : 'Freezer favourites'}</h2>
          </div>
          <Link className="shop-inline-link" href="/products?category=ice-creams">All ice cream <MoveUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="shop-product-grid shop-scroll-grid">
          {(live ? products.slice(0, 4) : rangePicks).map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
    </>
  );
}
