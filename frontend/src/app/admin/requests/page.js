'use client';

import { useEffect, useState } from 'react';
import { Check, MessageCircle, Phone, RotateCcw, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { requestAPI } from '@/lib/api';

const tabs = [['new', 'New'], ['done', 'Done'], ['declined', 'Can’t get']];

// wa.me needs the country code. Ten digits is an Indian mobile number.
function chatLink({ phone, customerName, productName, status }) {
  const digits = phone.replace(/\D/g, '');
  const number = digits.length === 10 ? `91${digits}` : digits.replace(/^0(?=\d{10}$)/, '91');
  const text = status === 'declined'
    ? `Hi ${customerName}, this is Neerza Amul Ice Cream Parlour. Sorry, we can’t get ${productName} right now.`
    : `Hi ${customerName}, this is Neerza Amul Ice Cream Parlour. You asked us for ${productName}. `;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

const when = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(date));

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('new');
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    requestAPI.getAll()
      .then(({ data }) => { if (active) { setRequests(data.requests); setStatus('ready'); } })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [attempt]);

  async function mark(entry, next) {
    const put = (value) => setRequests((list) => list.map((item) => (item._id === entry._id ? { ...item, status: value } : item)));
    put(next);
    try {
      await requestAPI.setStatus(entry._id, next);
      window.dispatchEvent(new Event('requests-changed'));
    } catch {
      put(entry.status);
      toast.error('Not saved. Please try again.');
    }
  }

  async function remove(entry) {
    if (!confirm(`Delete the request from ${entry.customerName}? This cannot be undone.`)) return;
    try {
      await requestAPI.delete(entry._id);
      setRequests((list) => list.filter((item) => item._id !== entry._id));
      toast.success('Request deleted');
      window.dispatchEvent(new Event('requests-changed'));
    } catch {
      toast.error('Not deleted. Please try again.');
    }
  }

  // Several people wanting the same thing is worth knowing before ordering stock.
  const waiting = {};
  requests.filter((entry) => entry.status === 'new').forEach((entry) => {
    const key = entry.productName.toLowerCase();
    waiting[key] = (waiting[key] || 0) + 1;
  });
  const shown = requests.filter((entry) => entry.status === tab);

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold font-[family-name:var(--font-heading)]">Requests</h1>
      <p className="text-sm text-text-secondary mb-4">Products your customers asked for.</p>
      <div className="admin-tabs" role="group" aria-label="Request status">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label} <small>{requests.filter((entry) => entry.status === key).length}</small></button>
        ))}
      </div>
      {status === 'loading' && <div role="status" aria-label="Loading requests">{[1, 2, 3].map((key) => <div key={key} className="skeleton h-28 rounded-2xl mb-3" />)}</div>}
      {status === 'error' && (
        <div className="admin-none" role="alert">
          <p>The shop server is not answering. It may be waking up.</p>
          <button type="button" className="btn-primary mt-3" onClick={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>Try again</button>
        </div>
      )}
      {status === 'ready' && !shown.length && <p className="admin-none">{tab === 'new' ? 'No new requests. You’re all caught up.' : 'Nothing here yet.'}</p>}
      <ul className="admin-requests">
        {shown.map((entry) => (
          <li key={entry._id}>
            <div className="admin-request-main">
              <h2>{entry.productName}{entry.packSize && <span> · {entry.packSize}</span>}</h2>
              {entry.note && <p className="admin-request-note">“{entry.note}”</p>}
              <p>{entry.customerName} · {entry.phone} · {when(entry.createdAt)}</p>
              {tab === 'new' && waiting[entry.productName.toLowerCase()] > 1 && <p className="admin-popular">{waiting[entry.productName.toLowerCase()]} people want this</p>}
            </div>
            <div className="admin-request-actions">
              <a href={`tel:${entry.phone}`}><Phone size={16} aria-hidden="true" /> Call</a>
              <a href={chatLink(entry)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>
              {tab === 'new' ? (
                <>
                  <button type="button" data-tone="good" onClick={() => mark(entry, 'done')}><Check size={16} aria-hidden="true" /> Done</button>
                  <button type="button" onClick={() => mark(entry, 'declined')}><X size={16} aria-hidden="true" /> Can’t get</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => mark(entry, 'new')}><RotateCcw size={16} aria-hidden="true" /> Back to new</button>
                  <button type="button" onClick={() => remove(entry)}><Trash2 size={16} aria-hidden="true" /> Delete</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
