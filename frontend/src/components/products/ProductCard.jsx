'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, MessageCircle, Minus, Plus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { canOrder, getProductPhoto } from '@/data/catalog';
import { formatPrice, getDiscountedPrice, getStockStatus } from '@/lib/utils';
import { productEnquiryLink } from '@/lib/whatsapp';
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
    <article className="shop-card">
      <div className="shop-card-picture" data-color={product.category?.color || 'pistachio'}>
        <Link href={productPath} aria-label={product.name} className="shop-card-image">
          <Image src={photo.src} alt="" fill sizes="(max-width: 620px) 45vw, (max-width: 920px) 30vw, 23vw" />
        </Link>
        {photo.isRange && <span className="shop-photo-label">Amul range photo</span>}
        <button type="button" onClick={() => toggleWishlist(product)} className="shop-card-heart" aria-pressed={wishlisted} aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}>
          <Heart size={19} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
      <div className="shop-card-info">
        <p className="shop-card-meta">
          {product.rangeOnly ? 'Ask for availability' : stockStatus.label}
          {product.quantity && ` · ${product.quantity}`}
        </p>
        <h3><Link href={productPath}>{product.name}</Link></h3>
        <div className="shop-card-footer">
          {product.rangeOnly ? (
            <a className="card-enquiry" href={productEnquiryLink(product)} target="_blank" rel="noopener noreferrer" aria-label={`Ask on WhatsApp about ${product.name}`}>
              <MessageCircle size={17} aria-hidden="true" /> Ask on WhatsApp
            </a>
          ) : (
            <>
              <div className="shop-card-price">
                {formatPrice(getDiscountedPrice(product.price, product.discount))}
                {product.discount > 0 && <del>{formatPrice(product.price)}</del>}
              </div>
              {orderable && (qty ? (
                <div className="card-quantity">
                  <button type="button" onClick={() => updateQty(product._id, qty - 1)} aria-label={`Remove one ${product.name}`}><Minus size={15} /></button>
                  <span key={qty} aria-live="polite">{qty}</span>
                  <button type="button" disabled={qty >= product.stock} onClick={() => updateQty(product._id, qty + 1)} aria-label={`Add one ${product.name}`}><Plus size={15} /></button>
                </div>
              ) : (
                <button type="button" onClick={add} className="card-add" aria-label={`Add ${product.name} to cart`} id={`add-to-cart-${product._id}`}><Plus size={19} /></button>
              ))}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
