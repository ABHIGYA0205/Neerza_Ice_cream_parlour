'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, MoveUpRight } from 'lucide-react';
import { bannerAPI } from '@/lib/api';
import './promos.css';

// The original artwork contains embedded text and, in two cases, two stacked ads.
// Frame the product photos separately from the editable banner copy.
const artwork = {
  '/uploads/1780216812270-738364266.png': { crop: 'top-right', category: 'ice-creams' },
  '/uploads/1780217003705-537968339.png': { crop: 'top-right', category: 'chocolates' },
  '/uploads/1780217114444-845138660.png': { crop: 'right', category: 'lassi-beverages' },
};

export default function PromoBanners() {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let active = true;
    bannerAPI.getAll().then(({ data }) => {
      const promotions = data.banners || data;
      if (active && Array.isArray(promotions)) setBanners(promotions);
    }).catch(() => {
      // The rest of the shop is available even when there are no promotions.
    });
    return () => { active = false; };
  }, []);

  if (!banners.length) return null;
  const banner = banners[current];
  const category = artwork[banner.image]?.category;
  const destination = banner.link?.trim() || (category ? `/products?category=${category}` : '/products');

  function step(direction) {
    setCurrent((index) => (index + direction + banners.length) % banners.length);
  }

  return (
    <section className="shop-shell shop-promos shop-scroll-reveal" aria-label="Amul highlights">
      <div className="promo-gallery" aria-hidden="true">
        {banners.map((slide, index) => (
          <div key={slide._id} className="promo-image" data-active={current === index} data-crop={artwork[slide.image]?.crop}>
            <Image
              src={slide.image}
              alt=""
              width={1200}
              height={800}
              sizes={artwork[slide.image] ? '(max-width: 760px) 160vw, 95vw' : '(max-width: 760px) 100vw, 50vw'}
              unoptimized={!slide.image.startsWith('/')}
            />
          </div>
        ))}
      </div>
      <div className="promo-panel">
        <div aria-live="polite" aria-atomic="true" className="promo-copy">
          {banners.map((slide, index) => (
            <div key={slide._id} aria-hidden={current !== index}>
              <h2>{slide.title}</h2>
              {slide.subtitle && <p>{slide.subtitle}</p>}
            </div>
          ))}
        </div>
        <div className="promo-actions">
          <Link href={destination} className="shop-button shop-button-primary">
            Shop now <MoveUpRight size={17} aria-hidden="true" />
          </Link>
          {banners.length > 1 && (
            <div className="promo-controls">
              <button type="button" onClick={() => step(-1)} aria-label="Previous banner"><ArrowLeft size={17} /></button>
              {banners.map((slide, index) => (
                <button key={slide._id} type="button" aria-label={`Go to slide ${index + 1}`}
                  aria-pressed={current === index} onClick={() => setCurrent(index)} />
              ))}
              <button type="button" onClick={() => step(1)} aria-label="Next banner"><ArrowRight size={17} /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
