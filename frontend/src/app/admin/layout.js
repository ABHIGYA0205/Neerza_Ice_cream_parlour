'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { orderAPI } from '@/lib/api';
import './admin.css';
import {
  LayoutDashboard,
  Package,
  Grid3X3,
  Image as ImageIcon,
  ToggleRight,
  PackageSearch,
  ShoppingBag,
  BellRing,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { useState } from 'react';

const sidebarLinks = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { href: '/admin/requests', icon: PackageSearch, label: 'Requests' },
  { href: '/admin/inventory', icon: ToggleRight, label: 'On / Off' },
  { href: '/admin/products', icon: Package, label: 'Products' },
  { href: '/admin/categories', icon: Grid3X3, label: 'Categories' },
  { href: '/admin/banners', icon: ImageIcon, label: 'Banners' },
  { href: '/admin/alerts', icon: BellRing, label: 'Phone alerts' },
];

// The four things used every day, within thumb reach on a phone.
const bottomLinks = sidebarLinks.slice(0, 4);

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const [waiting, setWaiting] = useState({});
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Skip auth check on login page
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!loading && !isLoginPage && !user) {
      router.push('/admin/login');
    }
  }, [user, loading, isLoginPage, router]);

  // Keep the badges for new orders and requests current while the admin works.
  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const check = () => orderAPI.getWaiting()
      .then(({ data }) => { if (active) setWaiting({ '/admin/orders': data.orders, '/admin/requests': data.requests }); })
      .catch(() => { /* The badge can wait for the next check. */ });
    check();
    const timer = setInterval(check, 60000);
    window.addEventListener('waiting-changed', check);
    return () => { active = false; clearInterval(timer); window.removeEventListener('waiting-changed', check); };
  }, [user]);

  const badge = ({ href }) => waiting[href] > 0 &&
    <span className="admin-badge" aria-label={`${waiting[href]} new`}>{waiting[href] > 99 ? '99+' : waiting[href]}</span>;

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="text-center">
          <div className="w-8 h-8 border-3 border-amul-red border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-border flex-col fixed h-full z-30">
        <div className="p-5 border-b border-border">
          <Image src="/images/logo.png" alt="Neerza Amul" width={120} height={44} className="h-8 w-auto" />
          <p className="text-[10px] text-text-muted mt-1">Store Admin Panel</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amul-red text-white'
                    : 'text-text-secondary hover:bg-cream hover:text-text-primary'
                }`}
              >
                <Icon size={18} />
                {link.label} {badge(link)}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-cream hover:text-text-primary transition-colors"
          >
            <Home size={18} />
            View Store
          </Link>
          <button
            onClick={() => { logout(); router.push('/admin/login'); }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger-light transition-colors w-full"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 lg:ml-64">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-20 bg-white border-b border-border px-4 h-14 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2" aria-label="Open menu">
            <Menu size={20} />
          </button>
          <Image src="/images/logo.png" alt="Neerza Amul" width={100} height={36} className="h-7 w-auto" />
          <button onClick={() => { logout(); router.push('/admin/login'); }} className="p-2 text-danger" aria-label="Log out">
            <LogOut size={18} />
          </button>
        </header>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <>
            <div className="lg:hidden fixed inset-0 bg-black/30 z-40" onClick={() => setSidebarOpen(false)} />
            <div className="lg:hidden fixed top-0 left-0 w-64 h-full bg-white z-50 shadow-2xl">
              <div className="p-5 border-b border-border flex justify-between items-center">
                <Image src="/images/logo.png" alt="Neerza Amul" width={100} height={36} className="h-7 w-auto" />
                <button onClick={() => setSidebarOpen(false)} className="p-2" aria-label="Close menu"><X size={20} /></button>
              </div>
              <nav className="p-3 space-y-1">
                {sidebarLinks.map((link) => {
                  const isActive = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-amul-red text-white'
                          : 'text-text-secondary hover:bg-cream'
                      }`}
                    >
                      <Icon size={18} />
                      {link.label} {badge(link)}
                    </Link>
                  );
                })}
                <Link
                  href="/"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-cream transition-colors"
                >
                  <Home size={18} />
                  View Store
                </Link>
              </nav>
            </div>
          </>
        )}

        {/* Page content */}
        <main className="p-4 pb-28 md:p-6 lg:pb-6 max-w-6xl mx-auto">
          {children}
        </main>
        <nav className="admin-bottom" aria-label="Quick links">
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>
                <Icon size={21} aria-hidden="true" /> {link.label} {badge(link)}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
