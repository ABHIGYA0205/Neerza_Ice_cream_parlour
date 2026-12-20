'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MoveUpRight } from 'lucide-react';
import { productAPI } from '@/lib/api';
import { canOrder, enrichLiveProduct, rangeProducts } from '@/data/catalog';
import ProductCard from '@/components/products/ProductCard';

const picks = ['range-ice-creams-pista-kulfi', 'range-ice-creams-chocolate-brownie-cup', 'range-ice-creams-blackcurrant-tricone', 'range-ice-creams-tru-tender-coconut-ice-cream-tub'];
const rangePicks = picks.map((id) => rangeProducts.find((product) => product._id === id));

export default function FreezerPicks() {
  const [data, setData] = useState({ products: rangePicks, live: false });

  useEffect(() => {
    let active = true;
    productAPI.getAll({ availability: true, limit: 500 }).then(({ data: result }) => {
      const products = (result.products || result).filter((product) => product.category?.slug === 'ice-creams' && canOrder(product));
      const featured = products
        .sort((a, b) => Number(Boolean(b.isFeatured || b.isBestSeller)) - Number(Boolean(a.isFeatured || a.isBestSeller)))
        .slice(0, 4).map(enrichLiveProduct);
      if (active && featured.length) setData({ products: featured, live: true });
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <section className="shop-shell shop-section freezer-picks" aria-labelledby="freezer-title">
      <div className="shop-section-heading shop-scroll-reveal">
        <div>
          <p className="shop-kicker">Ice cream counter</p>
          <h2 id="freezer-title">{data.live ? 'In the freezer today' : 'Freezer favourites'}</h2>
        </div>
        <Link className="shop-inline-link" href="/products?category=ice-creams">All ice cream <MoveUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="shop-product-grid shop-scroll-grid">
        {data.products.map((product) => <ProductCard key={product._id} product={product} />)}
      </div>
    </section>
  );
}
