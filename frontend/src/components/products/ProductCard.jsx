'use client';

import Link from 'next/link';
import { Heart, Minus, PackageSearch, Plus } from 'lucide-react';
import ProductPhoto from './ProductPhoto';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { canOrder, getProductPhoto } from '@/data/catalog';
import { formatPrice, getDiscountedPrice, getStockStatus } from '@/lib/utils';
import { requestLink } from '@/lib/whatsapp';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart, getItemQty, updateQty } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const qty = getItemQty(product._id);
  const wishlisted = isInWishlist(product._id);
  const orderable = canOrder(product);
  const productPath = `/products/${product._id}`;
  const stockStatus = getStockStatus(product.stock, product.availability);
  const photo = getProductPhoto(product);

  function add() {
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  }

  return (
    <article className="shop-card" data-sold-out={!product.rangeOnly && !orderable}>
      <div className="shop-card-picture" data-color={product.category?.color || 'pistachio'}>
        <Link href={productPath} aria-label={product.name} className="shop-card-image">
          <ProductPhoto photo={photo} sizes="(max-width: 760px) 46vw, (max-width: 1010px) 31vw, 300px" />
        </Link>
        {photo.isRange && <span className="shop-photo-label">Range photo</span>}
        {product.discount > 0 && <span className="shop-card-offer">{product.discount}% off</span>}
        <button type="button" onClick={() => toggleWishlist(product)} className="shop-card-heart" aria-pressed={wishlisted} aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}>
          <Heart size={19} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
      <div className="shop-card-info">
        <p className="shop-card-meta">
          {[!product.rangeOnly && stockStatus.label, product.quantity].filter(Boolean).join(' · ') || 'On request'}
        </p>
        <h3><Link href={productPath}>{product.name}</Link></h3>
        <div className="shop-card-footer">
          {!product.rangeOnly && (
            <div className="shop-card-price">
              {formatPrice(getDiscountedPrice(product.price, product.discount))}
              {product.discount > 0 && <del>{formatPrice(product.price)}</del>}
            </div>
          )}
          {!orderable ? (
            <Link className="card-request" href={requestLink(product)} aria-label={`Request ${product.name}`}>
              <PackageSearch size={16} aria-hidden="true" /> Request
            </Link>
          ) : qty ? (
            <div className="card-quantity">
              <button type="button" onClick={() => updateQty(product._id, qty - 1)} aria-label={`Remove one ${product.name}`}><Minus size={16} /></button>
              <span key={qty} aria-live="polite">{qty}</span>
              <button type="button" disabled={qty >= product.stock} onClick={() => updateQty(product._id, qty + 1)} aria-label={`Add one ${product.name}`}><Plus size={16} /></button>
            </div>
          ) : (
            <button type="button" onClick={add} className="card-add" aria-label={`Add ${product.name} to cart`} id={`add-to-cart-${product._id}`}><Plus size={18} aria-hidden="true" /> Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
