'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { IceCreamCone, MapPin, MoveUpRight, Pause, Play } from 'lucide-react';
import { store } from '@/lib/store';

const flavors = [
  { name: 'Cones', title: 'Amul TriCones', format: 'cones', color: 'pistachio', packs: [2, 4, 24], alt: 'Amul Blackcurrant TriCone, Butterscotch TriCone and Frostik packs' },
  { name: 'Kulfi', title: 'Traditional kulfi', format: 'kulfi', color: 'rose', packs: [19, 22, 23], alt: 'Amul Badshahi, Mawa Malai and Punjabi Kulfi packs' },
  { name: 'Cups', title: 'Ice cream cups', format: 'cups', color: 'yellow', packs: [6, 8, 12], alt: 'Amul Butterscotch Bliss, Chocolate Brownie and Rajbhog cup packs' },
];

export default function HeroBanner() {
  const [selected, setSelected] = useState(0);
  const [visited, setVisited] = useState([0]);
  const [backgroundPaused, setBackgroundPaused] = useState(false);
  const flavor = flavors[selected];
  const backgroundAction = backgroundPaused ? 'Play background animation' : 'Pause background animation';

  function selectFlavor(index) {
    setVisited((previous) => previous.includes(index) ? previous : [...previous, index]);
    setSelected(index);
  }

  return (
    <section className="shop-shell shop-hero" aria-labelledby="shop-title">
      <div className="hero-copy">
        <p className="shop-kicker"><MapPin size={15} aria-hidden="true" /> {store.area}</p>
        <h1 id="shop-title">Your neighbourhood <em>ice cream stop.</em></h1>
        <p className="hero-intro">From the first bite of a chocolate cone to the last spoon of kulfi. Find your favourite Amul treats and everyday dairy at Neerza.</p>
        <div className="hero-actions">
          <Link className="shop-button shop-button-primary" href="/products?category=ice-creams"><IceCreamCone size={19} aria-hidden="true" /> Explore ice cream</Link>
          <a className="shop-button shop-button-outline" href={store.directions} target="_blank" rel="noopener noreferrer"><MapPin size={18} aria-hidden="true" /> Get directions</a>
        </div>
      </div>
      <div className="hero-visual" data-background-paused={backgroundPaused}>
        <div className="hero-backdrops" aria-hidden="true">
          {flavors.map((option, index) => (
            <div key={option.color} className="hero-backdrop" data-color={option.color} data-active={index === selected} />
          ))}
        </div>
        <div className="hero-orbit" aria-hidden="true" />
        <div className="hero-bubbles" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        {flavors.map((option, index) => visited.includes(index) && (
          <div key={option.name} role="img" aria-label={option.alt} aria-hidden={index !== selected}
            className={index === selected ? 'hero-photos is-selected' : 'hero-photos'}>
            {option.packs.map((pack, position) => (
              <div className={`hero-pack hero-pack-${position}`} key={position}>
                <Image
                  fill
                  preload={index === 0 && position === 1}
                  loading={index === 0 && position === 1 ? undefined : 'eager'}
                  sizes="(max-width: 760px) 55vw, 28vw"
                  src={`/images/catalog/ice-cream-${pack}.webp`}
                  alt=""
                />
              </div>
            ))}
          </div>
        ))}
        <div className="hero-visual-shade" aria-hidden="true" />
        <button
          className="hero-motion-toggle"
          type="button"
          aria-label={backgroundAction}
          title={backgroundAction}
          onClick={() => setBackgroundPaused((paused) => !paused)}
        >
          {backgroundPaused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
        <div className="hero-visual-caption">
          <div>
            <p className="hero-caption-label">Find your favourite</p>
            <Link key={flavor.format} className="hero-flavor-link" href={`/products?category=ice-creams&format=${flavor.format}`}>{flavor.title} <MoveUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="flavor-controls" role="group" aria-label="Featured ice cream">
            {flavors.map((option, index) => (
              <button key={option.name} type="button" aria-pressed={index === selected} onClick={() => selectFlavor(index)}>
                {option.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
