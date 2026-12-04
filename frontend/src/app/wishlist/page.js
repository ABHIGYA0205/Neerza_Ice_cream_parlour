'use client';

import Link from 'next/link';
import ProductCard from '@/components/products/ProductCard';
import { useWishlist } from '@/context/WishlistContext';

export default function WishlistPage() {
  const { items } = useWishlist();
  return (
    <div className="shop-shell shop-section">
      <div className="catalog-heading">
        <p className="shop-kicker">Neerza</p>
        <h1>Saved favourites.</h1>
        <p>Keep track of the Amul treats you want to try.</p>
      </div>
      {items.length ? (
        <div className="shop-product-grid">{items.map((product) => <ProductCard key={product._id} product={product} />)}</div>
      ) : (
        <div className="catalog-empty">
          <h2>Your wishlist is empty</h2>
          <p>Use the heart on a product to save it here.</p>
          <Link className="shop-button shop-button-primary" href="/products">Browse Amul products</Link>
        </div>
      )}
    </div>
  );
}
