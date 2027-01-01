'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingCart, Menu, X, Home, IceCreamCone, Grid3X3, MapPin, PackageSearch, CircleUserRound } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAccount } from '@/lib/account';
import { store } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const router = useRouter();
  const { totalItems } = useCart();
  const { items } = useWishlist();
  const account = useAccount();
  const accountLink = account ? { href: '/account', label: 'My account' } : { href: '/signin', label: 'Sign in' };
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/products?category=ice-creams', label: 'Ice cream', icon: IceCreamCone },
    { href: '/products', label: 'All products', icon: Grid3X3 },
    { href: '/request', label: 'Request a product', icon: PackageSearch },
    { href: '/#about', label: 'Visit the shop', icon: MapPin },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 glass shop-header border-b border-border/50">
        <div className="shop-shell flex items-center justify-between gap-2 h-[66px] md:h-[74px]">
          {/* Logo */}
          <Link href="/" className="shop-brand flex items-center gap-2 shrink-0 group">
            <Image src="/images/logo.png" alt="Amul" width={93} height={36} className="h-7 w-auto object-contain" preload />
            <span className="border-l border-border pl-2 leading-tight"><strong className="block font-[family-name:var(--font-heading)] text-xl tracking-tight">Neerza</strong><span className="block text-[11px] font-semibold text-text-muted">Ice Cream Parlour</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="shop-nav hidden lg:flex items-center gap-1" aria-label="Main">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-2.5 xl:px-4 py-2 text-sm font-semibold text-text-secondary hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-0.5">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-xl hover:bg-primary-50 transition-colors"
              aria-label="Search"
              aria-expanded={searchOpen}
              id="header-search-btn"
            >
              <Search size={20} className="text-text-secondary" />
            </motion.button>

            <Link href="/wishlist" aria-label="Wishlist" className="hidden md:grid place-items-center p-2 rounded-xl text-text-secondary hover:text-primary hover:bg-primary-50">
              <Heart size={20} fill={items.length ? 'currentColor' : 'none'} className={items.length ? 'text-primary' : ''} />
            </Link>
            <Link
              href="/cart"
              className="p-2 rounded-xl hover:bg-primary-50 transition-colors relative group"
              aria-label="Cart"
              id="header-cart-btn"
            >
              <ShoppingCart size={20} className="text-text-secondary group-hover:text-primary transition-colors" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0.75 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                    className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-primary to-secondary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md shadow-primary/30"
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {store.googleClientId && (
              <Link href={accountLink.href} className="header-account" aria-label={accountLink.label} id="header-account-btn">
                {account ? <b aria-hidden="true">{account.name.charAt(0).toUpperCase()}</b> : <CircleUserRound size={20} />}
                <span>{accountLink.label}</span>
              </Link>
            )}

            {/* Mobile menu toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-primary-50 transition-colors"
              aria-label="Menu"
              aria-expanded={menuOpen}
              id="header-menu-btn"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.button>
          </div>
        </div>

        {/* Search bar expandable */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-border/50"
            >
              <form onSubmit={handleSearch} className="shop-shell py-3">
                <div className="relative">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="search"
                    enterKeyHint="search"
                    aria-label="Search products"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ice cream, milk, butter, cheese..."
                    className="w-full pl-10 pr-4 py-2.5 bg-primary-50 border border-primary/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-text-muted"
                    autoFocus
                    id="search-input"
                  />
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 w-72 h-full bg-white z-50 shadow-2xl"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-8">
                  <Image src="/images/logo.png" alt="Neerza Amul" width={100} height={36} className="h-8 w-auto" />
                  <motion.button whileTap={{ scale: 0.9, rotate: 90 }} onClick={() => setMenuOpen(false)} className="p-2" aria-label="Close menu">
                    <X size={24} />
                  </motion.button>
                </div>
                <nav className="flex flex-col gap-1 stagger-children">
                  {navLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 text-base font-medium text-text-primary hover:text-primary hover:bg-primary-50 rounded-xl transition-all py-3 px-3"
                      >
                        <Icon size={18} className="text-text-muted" />
                        {item.label}
                      </Link>
                    );
                  })}
                  {store.googleClientId && (
                    <Link
                      href={accountLink.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 text-base font-medium text-text-primary hover:text-primary hover:bg-primary-50 rounded-xl transition-all py-3 px-3"
                    >
                      <CircleUserRound size={18} className="text-text-muted" />
                      {accountLink.label}
                    </Link>
                  )}
                  <Link
                    href="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 text-base font-medium text-text-primary hover:text-primary hover:bg-primary-50 rounded-xl transition-all py-3 px-3"
                  >
                    <ShoppingCart size={18} className="text-text-muted" />
                    My Cart
                    {totalItems > 0 && (
                      <span className="ml-auto bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">{totalItems}</span>
                    )}
                  </Link>
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
