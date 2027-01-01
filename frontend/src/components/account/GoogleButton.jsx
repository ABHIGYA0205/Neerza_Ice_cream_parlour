'use client';

import { useRef, useState } from 'react';
import Script from 'next/script';
import { store } from '@/lib/store';

/** Google's own button. Calls onCredential with the sign-in Google hands back. */
export default function GoogleButton({ onCredential }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);

  function show() {
    const google = window.google?.accounts?.id;
    if (!google || !box.current) return;
    google.initialize({
      client_id: store.googleClientId,
      callback: ({ credential }) => onCredential(credential),
    });
    google.renderButton(box.current, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: Math.min(340, Math.max(200, box.current.clientWidth)),
    });
  }

  return (
    <>
      <div ref={box} className="google-button" />
      {failed && <p role="alert" className="request-error">Google could not be reached. Check your internet, then reload this page.</p>}
      <Script src="https://accounts.google.com/gsi/client" onReady={show} onError={() => setFailed(true)} />
    </>
  );
}
