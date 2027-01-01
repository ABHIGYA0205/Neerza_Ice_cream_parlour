'use client';

import { useEffect } from 'react';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AuthProvider } from '@/context/AuthContext';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import WhatsAppFAB from '@/components/layout/WhatsAppFAB';
import CartBar from '@/components/layout/CartBar';
import Footer from '@/components/layout/Footer';
import { usePathname } from 'next/navigation';
import { sendOrder } from '@/lib/order';

export default function ClientProviders({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  // Finish sending an order that didn't get through last time.
  useEffect(() => { sendOrder(); }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 2000,
              style: {
                borderRadius: '12px',
                background: '#1A1A2E',
                color: '#fff',
                fontSize: '14px',
              },
            }}
          />
          {!isAdmin && <Header />}
          <main className={`flex-1 ${!isAdmin ? 'main-content' : ''}`}>
            {!isAdmin && pathname !== '/' && (
              <div key={pathname} className="shop-ambient" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
            {children}
          </main>
          {!isAdmin && <Footer />}
          {!isAdmin && !['/', '/cart', '/request', '/signin', '/account'].includes(pathname) && <WhatsAppFAB />}
          {!isAdmin && !['/cart', '/request', '/signin'].includes(pathname) && <CartBar />}
          {!isAdmin && <BottomNav />}
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
    </MotionConfig>
  );
}
