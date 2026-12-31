'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Send } from 'lucide-react';
import { requestAPI, wakeServer } from '@/lib/api';
import { rangeProducts } from '@/data/catalog';
import { cleanPhone, saveCustomer, savedCustomer, validPhone } from '@/lib/customer';
import { requestMessage, whatsappLink } from '@/lib/whatsapp';

const suggestions = [...new Set(rangeProducts.map((product) => product.name))].sort();

export default function RequestForm({ item, size }) {
  const [form, setForm] = useState({ productName: item, packSize: size, note: '', customerName: '', phone: '' });
  const [state, setState] = useState('idle'); // idle, sending, sent, failed
  const [error, setError] = useState('');
  const result = useRef(null);

  useEffect(() => {
    wakeServer();
    const saved = savedCustomer();
    if (saved.name || saved.phone) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only readable in the browser
      setForm((current) => ({ ...current, customerName: saved.name, phone: saved.phone }));
    }
  }, []);

  useEffect(() => {
    if (state === 'sent' || state === 'failed') result.current?.focus();
  }, [state]);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  };

  async function submit(event) {
    event.preventDefault();
    const phone = cleanPhone(form.phone);
    if (!form.productName.trim() || !form.customerName.trim()) {
      setError('Please fill in the product and your name.');
      return;
    }
    if (!validPhone(phone)) {
      setError('Please check your phone number. It needs at least 10 digits.');
      return;
    }
    setState('sending');
    setError('');
    try {
      await requestAPI.create({ ...form, phone });
      saveCustomer(form.customerName.trim(), phone);
      setState('sent');
    } catch (failure) {
      const status = failure.response?.status;
      if (status === 400 || status === 429) {
        setError(failure.response.data?.message || 'Please check the form and try again.');
        setState('idle');
      } else {
        setState('failed');
      }
    }
  }

  const chatLink = whatsappLink(requestMessage({ ...form, phone: cleanPhone(form.phone) }));

  if (state === 'sent') {
    return (
      <div className="request-card request-done" ref={result} tabIndex={-1} role="status">
        <svg className="request-tick" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="36" pathLength="1" /><path d="M24 41 L36 53 L57 29" pathLength="1" />
        </svg>
        <h2>Request sent!</h2>
        <p>We’ll check for <strong>{form.productName}</strong> and reply on <strong>{form.phone}</strong>.</p>
        <div className="hero-actions justify-center">
          <button type="button" className="shop-button shop-button-primary"
            onClick={() => { setForm((current) => ({ ...current, productName: '', packSize: '', note: '' })); setState('idle'); }}>Ask for another</button>
          <Link className="shop-button shop-button-outline" href="/products">Back to products</Link>
        </div>
      </div>
    );
  }

  const sending = state === 'sending';
  return (
    <form className="request-card" onSubmit={submit} noValidate>
      <label htmlFor="request-product">Which product? <b aria-hidden="true">*</b></label>
      <input id="request-product" name="productName" value={form.productName} onChange={change} required maxLength={120}
        list="request-suggestions" placeholder="e.g. Amul Rajbhog Kulfi" autoComplete="off" />
      <datalist id="request-suggestions">{suggestions.map((name) => <option key={name} value={name} />)}</datalist>

      <div className="request-pair">
        <div>
          <label htmlFor="request-name">Your name <b aria-hidden="true">*</b></label>
          <input id="request-name" name="customerName" value={form.customerName} onChange={change} required maxLength={60} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="request-phone">Phone number <b aria-hidden="true">*</b></label>
          <input id="request-phone" name="phone" type="tel" inputMode="tel" value={form.phone} onChange={change} required maxLength={20} autoComplete="tel" placeholder="10-digit mobile" />
        </div>
      </div>
      <div className="request-pair">
        <div>
          <label htmlFor="request-size">Pack size <small>(optional)</small></label>
          <input id="request-size" name="packSize" value={form.packSize} onChange={change} maxLength={60} placeholder="e.g. 500 ml" />
        </div>
        <div>
          <label htmlFor="request-note">How many, or by when? <small>(optional)</small></label>
          <input id="request-note" name="note" value={form.note} onChange={change} maxLength={300} placeholder="e.g. 6 pieces for Sunday" />
        </div>
      </div>

      {error && <p className="request-error" role="alert">{error}</p>}
      {state === 'failed' && (
        <div className="request-error" role="alert" ref={result} tabIndex={-1}>
          <p>We couldn’t send it from here. Try again, or send the same request on WhatsApp.</p>
        </div>
      )}
      <button type="submit" className="shop-button shop-button-primary" disabled={sending} aria-busy={sending}>
        <Send size={18} aria-hidden="true" /> {sending ? 'Sending…' : 'Send request'}
      </button>
      <a className="request-chat" href={chatLink} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={17} aria-hidden="true" /> Send on WhatsApp instead
      </a>
      <p className="request-privacy">Only the shop sees your name and number. We use them to reply to you.</p>
    </form>
  );
}
