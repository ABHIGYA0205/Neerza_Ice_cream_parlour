'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import GoogleButton from './GoogleButton';
import { useAuth } from '@/context/AuthContext';
import { signIn, useAccount } from '@/lib/account';
import { wakeServer } from '@/lib/api';
import { store } from '@/lib/store';

export default function SignIn({ next }) {
  const router = useRouter();
  const account = useAccount();
  const { isAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { wakeServer(); }, []);

  async function finish(credential) {
    setBusy(true);
    setError('');
    try {
      await signIn(credential);
      toast.success('You’re signed in');
      router.replace(next);
    } catch (problem) {
      setError(problem.name === 'TimeoutError' ? 'That took too long. Please try again.' : problem.message);
      setBusy(false);
    }
  }

  return (
    <div className="request-card signin-card">
      {account ? (
        <>
          <p className="font-bold">You’re signed in as {account.name}.</p>
          <Link href="/account" className="shop-button shop-button-primary">My account</Link>
        </>
      ) : store.googleClientId ? (
        <>
          <h2>Customers</h2>
          <div hidden={busy}><GoogleButton onCredential={finish} /></div>
          {busy && <p role="status" className="signin-busy">Signing you in… the first time can take half a minute.</p>}
          {error && <p role="alert" className="request-error">{error}</p>}
          <p className="request-privacy">New here? The same button makes your account. We get your name and email from Google, never your password. <Link href="/privacy" className="underline">Privacy</Link></p>
        </>
      ) : (
        <p>Customer sign-in is not open yet. You can order without an account.</p>
      )}
      <Link href={isAdmin ? '/admin' : '/admin/login'} className="signin-admin">
        <LockKeyhole size={17} /> {isAdmin ? 'Open the admin page' : 'Shop admin? Sign in here'}
      </Link>
    </div>
  );
}
