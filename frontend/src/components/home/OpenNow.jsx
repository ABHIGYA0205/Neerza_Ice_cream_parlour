'use client';

import { useSyncExternalStore } from 'react';
import { store } from '@/lib/store';

const subscribe = (notify) => {
  const timer = setInterval(notify, 30000);
  return () => clearInterval(timer);
};

// Shop time, wherever the visitor's clock is set.
function isOpen() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()));
  return hour >= store.opensAt && hour < store.closesAt;
}

export default function OpenNow() {
  const open = useSyncExternalStore(subscribe, isOpen, () => null);
  if (open === null) return store.hours;
  return (
    <span className="open-now" data-open={open}>
      <i aria-hidden="true" /> {open ? 'Open now' : 'Closed now'} · {open ? 'till 10 PM' : 'opens 9 AM'}
    </span>
  );
}
