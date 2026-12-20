'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Gift, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { getProductPhoto } from '@/data/catalog';
import { formatPrice } from '@/lib/utils';
import { reviewCombo, unitPrice } from '@/lib/combo';
import './combo.css';

function ComboChoice({ product, qty, remaining, checking, change }) {
  const photo = getProductPhoto(product);
  const limit = qty >= remaining;
  return (
    <article className="combo-choice" data-picked={qty > 0} data-kind={product.format}>
      <div className="combo-photo">
        <Image src={photo.src} alt="" fill sizes="(max-width: 480px) 40vw, 170px" />
        {photo.isRange && <small>Range photo</small>}
      </div>
      <h3>{product.name.replace(/^Amul /i, '')}</h3>
      <p>{product.quantity} <strong>{formatPrice(unitPrice(product))}</strong></p>
      <div className="combo-stepper">
        {qty > 0 && <>
          <button type="button" aria-label={`Remove one ${product.name} from combo`}
            disabled={checking} onClick={() => change(qty - 1)}><Minus size={17} /></button>
          <span key={qty}>{qty}</span>
        </>}
        <button type="button" aria-label={`Add one ${product.name} to combo`}
          disabled={checking || limit} onClick={() => change(qty + 1)}>
          {!qty && (limit ? 'In cart' : 'Add')}
          {(!limit || qty > 0) && <Plus size={17} />}
        </button>
      </div>
    </article>
  );
}

export default function ComboBuilder({ products, retry, fetchIceCream, onRefresh }) {
  const { getItemQty, addCombo } = useCart();
  const [amounts, setAmounts] = useState({});
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');
  const [added, setAdded] = useState(false);
  const rail = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: true });
  const cartQty = useRef(getItemQty);
  const selection = (products || []).filter((product) => amounts[product._id] > 0);
  const count = selection.reduce((sum, product) => sum + amounts[product._id], 0);
  const total = selection.reduce((sum, product) => sum + unitPrice(product) * amounts[product._id], 0);

  // The cart can change while a stock request is in flight.
  useEffect(() => {
    cartQty.current = getItemQty;
    return () => { cartQty.current = null; };
  }, [getItemQty]);

  function choose(id, qty) {
    setNotice('');
    setAdded(false);
    setAmounts((previous) => ({ ...previous, [id]: qty }));
  }

  useEffect(() => {
    const list = rail.current;
    if (!list) return;
    function updateEnds() {
      const start = list.scrollLeft <= 1;
      const end = list.scrollWidth - list.clientWidth - list.scrollLeft <= 1;
      setEnds((old) => old.start === start && old.end === end ? old : { start, end });
    }
    const observer = new ResizeObserver(updateEnds);
    observer.observe(list);
    list.addEventListener('scroll', updateEnds, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', updateEnds);
    };
  }, [products]);

  function scrollChoices(direction) {
    const list = rail.current;
    const distance = list.children[1].offsetLeft - list.children[0].offsetLeft;
    list.scrollBy({ left: direction * distance });
  }

  async function submit() {
    if (count < 2 || checking) return;
    setChecking(true);
    setNotice('');
    try {
      const fresh = await fetchIceCream();
      if (!cartQty.current) return;
      onRefresh(fresh);
      const { lines, revised, changed } = reviewCombo(selection, amounts, fresh, cartQty.current);
      if (changed) {
        setAmounts(revised);
        setNotice('Stock or prices changed. Please check your updated combo before adding it.');
        return;
      }
      addCombo(lines);
      setAmounts({});
      setAdded(true);
      setNotice(`${count} treats added to your cart · ${formatPrice(total)}`);
    } catch {
      setNotice('Couldn’t confirm stock. Your picks are saved here. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <section id="combo" className="shop-shell shop-section combo" aria-labelledby="combo-title">
      <div className="shop-section-heading">
        <div>
          <p className="shop-kicker"><Gift size={16} aria-hidden="true" /> Mix &amp; match</p>
          <h2 id="combo-title">Build your own <em>combo</em></h2>
          <p className="combo-intro">Pick two or more Amul treats. Double up on your favourites.</p>
        </div>
        {products?.length > 1 && !(ends.start && ends.end) && <div className="combo-arrows">
          <button type="button" aria-label="Previous treats" disabled={ends.start} onClick={() => scrollChoices(-1)}><ArrowLeft size={18} /></button>
          <button type="button" aria-label="More treats" disabled={ends.end} onClick={() => scrollChoices(1)}><ArrowRight size={18} /></button>
        </div>}
      </div>

      {!products?.length ? (
        <div className="combo-empty" role="status">
          {products === null ? 'Checking the freezer…' : <>
            <span>{notice || 'No live stock to show right now.'}</span>
            <button type="button" className="shop-button shop-button-outline" onClick={retry}>Check again</button>
          </>}
        </div>
      ) : <>
        <div ref={rail} className="combo-rail">
          {products.map((product) => (
            <ComboChoice key={product._id} product={product} qty={amounts[product._id] || 0}
              remaining={product.stock - getItemQty(product._id)} checking={checking}
              change={(qty) => choose(product._id, qty)} />
          ))}
        </div>
        <div className="combo-tray">
          {added ? <>
            <strong role="status"><Check size={21} /> {notice}</strong>
            <Link href="/cart" className="shop-button shop-button-primary">View cart <ArrowRight size={18} /></Link>
          </> : <>
            <div className="combo-summary">
              <div className="combo-preview" aria-hidden="true">
                {selection.slice(0, 3).map((product) => (
                  <span key={product._id}><Image src={getProductPhoto(product).src} fill sizes="48px" alt="" /></span>
                ))}
                {!count && <span><ShoppingBag size={20} /></span>}
              </div>
              <div aria-live="polite" aria-atomic="true">
                <strong>{count ? `${count} ${count === 1 ? 'treat' : 'treats'} · ${formatPrice(total)}` : 'Your combo'}</strong>
                <p>{count < 2 ? (count ? 'Pick one more' : 'Pick your first treat') : 'Ready to add'}</p>
              </div>
              {count > 0 && <button type="button" className="combo-clear" disabled={checking}
                onClick={() => { setAmounts({}); setNotice(''); }}>Clear</button>}
            </div>
            <button type="button" className="shop-button shop-button-primary" disabled={count < 2 || checking} onClick={submit}>
              <ShoppingBag size={18} aria-hidden="true" /> {checking ? 'Checking stock…' : 'Add combo to cart'}
            </button>
          </>}
        </div>
        {!added && notice && <p className="combo-alert" role="status">{notice}</p>}
      </>}
    </section>
  );
}
