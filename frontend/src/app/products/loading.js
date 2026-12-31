export default function Loading() {
  return (
    <div className="shop-shell shop-section" role="status" aria-label="Loading products">
      <div className="skeleton h-36 rounded-3xl mb-6" />
      <div className="skeleton h-12 rounded-xl mb-6" />
      <div className="shop-product-grid">
        {Array.from({ length: 8 }, (_, index) => <div key={index} className="skeleton aspect-[.8] rounded-[20px]" />)}
      </div>
    </div>
  );
}
