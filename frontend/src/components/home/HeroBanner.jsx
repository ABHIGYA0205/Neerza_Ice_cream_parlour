'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import { IceCreamCone, MapPin, MoveUpRight, Pause, Play, Sparkle } from 'lucide-react';
import { store } from '@/lib/store';
import './hero.css';

const flavors = [
  {
    name: 'Cones', format: 'cones',
    packs: ['ice-cream-2.webp', 'amul-belgian-chocolate-tricone.png', 'ice-cream-4.webp'],
    alt: 'Amul Blackcurrant, Belgian Chocolate and Butterscotch TriCones',
  },
  {
    name: 'Kulfi', format: 'kulfi',
    packs: ['ice-cream-19.webp', 'ice-cream-22.webp', 'ice-cream-23.webp'],
    alt: 'Amul Badshahi, Mawa Malai and Punjabi Kulfi',
  },
  {
    name: 'Cups', format: 'cups',
    packs: ['ice-cream-6.webp', 'ice-cream-8.webp', 'ice-cream-12.webp'],
    alt: 'Amul Butterscotch Bliss, Chocolate Brownie and Rajbhog cups',
  },
];

export default function HeroBanner() {
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const visual = useRef(null);
  const touchStart = useRef(null);
  const visible = useInView(visual, { amount: 0.2 });
  const flavor = flavors[selected];
  const motionAction = paused ? 'Play showcase' : 'Pause showcase';

  function step(direction) {
    setSelected((index) => (index + direction + flavors.length) % flavors.length);
  }

  function handleSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      step(dx < 0 ? 1 : -1);
    }
  }

  return (
    <section className="shop-hero" aria-labelledby="shop-title"
      data-flavor={flavor.format} data-paused={paused || !visible}>
      <div className="hero-glow" aria-hidden="true" />
      <div className="shop-shell hero-layout">
        <div className="hero-copy">
          <p className="shop-kicker"><MapPin size={16} aria-hidden="true" /> {store.area}</p>
          <h1 id="shop-title"><strong>Your local</strong> <em>ice cream</em> <span>parlour.</span></h1>
          <p className="hero-intro">Pick up Amul cones, kulfi and fresh dairy at Neerza on Madhyam Marg.</p>
          <div className="hero-actions">
            <Link className="shop-button shop-button-primary" href="/products?category=ice-creams">
              <IceCreamCone size={20} aria-hidden="true" /> Explore ice cream
            </Link>
            <a className="shop-button shop-button-outline" href={store.directions} target="_blank" rel="noopener noreferrer">
              <MapPin size={18} aria-hidden="true" /> Get directions
            </a>
          </div>
        </div>

        <div className="hero-visual" ref={visual} role="group" aria-label="Featured ice cream">
          <div className="hero-stage"
            onTouchStart={(event) => { touchStart.current = event.touches.length === 1 ? event.touches[0] : null; }}
            onTouchCancel={() => { touchStart.current = null; }}
            onTouchEnd={handleSwipe}
          >
            <div className="hero-sun" aria-hidden="true" />
            <div className="hero-orbit" aria-hidden="true" />
            <div className="hero-sprinkles" aria-hidden="true">
              <Sparkle /><Sparkle /><Sparkle />
              <i /><i /><i /><i /><i /><i />
            </div>
            {flavors.map((option, index) => (
              <div className="hero-photos" data-active={index === selected} data-format={option.format}
                key={option.format} role="img" aria-label={option.alt} aria-hidden={index !== selected}>
                {option.packs.map((pack, position) => (
                  <div className={`hero-pack hero-pack-${position}`} key={pack}>
                    <Image
                      fill
                      preload={index === 0 && position === 1}
                      loading={index === 0 && position === 1 ? undefined : 'eager'}
                      fetchPriority={index === 0 ? undefined : 'low'}
                      sizes="(max-width: 760px) 70vw, (max-width: 1280px) 36vw, 480px"
                      src={`/images/catalog/${pack}`}
                      alt=""
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="hero-controls">
            <div className="flavor-controls" role="group" aria-label="Choose a style">
              {flavors.map((option, index) => (
                <button key={option.format} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  {option.name}
                </button>
              ))}
            </div>
            <button type="button" className="hero-motion-toggle" aria-label={motionAction} title={motionAction}
              onClick={() => setPaused(!paused)}>
              <svg key={flavor.format} className="hero-timer" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="20" pathLength="1" onAnimationEnd={() => step(1)} />
              </svg>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </button>
            <Link href={`/products?category=ice-creams&format=${flavor.format}`}
              className="hero-flavor-link" aria-label={`Shop Amul ${flavor.name.toLowerCase()}`}>
              Shop {flavor.name.toLowerCase()} <MoveUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      <svg className="hero-wave" viewBox="0 0 1600 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 38 Q100 0 200 38 T400 38 T600 38 T800 38 T1000 38 T1200 38 T1400 38 T1600 38 V80 H0Z" />
      </svg>
    </section>
  );
}
