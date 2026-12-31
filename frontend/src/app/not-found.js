import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shop-shell shop-section catalog-empty">
      <p className="text-6xl mb-3" aria-hidden="true">🍦</p>
      <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)]">That one has melted away</h1>
      <p>This page or product isn’t here any more. You can still ask us for it.</p>
      <div className="hero-actions justify-center">
        <Link className="shop-button shop-button-primary" href="/products">See what’s in the shop</Link>
        <Link className="shop-button shop-button-outline" href="/request">Request a product</Link>
      </div>
    </div>
  );
}
