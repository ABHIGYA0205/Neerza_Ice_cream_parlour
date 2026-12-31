import Link from 'next/link';
import { PackageSearch } from 'lucide-react';

export default function RequestBanner() {
  return (
    <section className="shop-shell shop-scroll-reveal" aria-labelledby="request-banner-title">
      <div className="request-banner">
        <div>
          <h2 id="request-banner-title">Can’t find your favourite?</h2>
          <p>Name any Amul product. We’ll check if we can get it for you.</p>
        </div>
        <form action="/request" className="request-banner-form">
          <label htmlFor="request-banner-item" className="sr-only">Product you want</label>
          <input id="request-banner-item" name="item" maxLength={120} placeholder="e.g. Kesar Pista TriCone" autoComplete="off" />
          <button type="submit" className="shop-button shop-button-primary"><PackageSearch size={18} aria-hidden="true" /> Request it</button>
        </form>
        <Link href="/products" className="shop-inline-link">or browse what’s in the shop</Link>
      </div>
    </section>
  );
}
