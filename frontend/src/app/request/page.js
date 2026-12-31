import RequestForm from '@/components/request/RequestForm';
import { store } from '@/lib/store';

export const metadata = {
  title: 'Request a product | Neerza Amul Ice Cream Parlour, Jaipur',
  description: 'Can’t find an Amul product? Tell Neerza in Mansarovar, Jaipur what you want and we’ll check if we can get it for you.',
  alternates: { canonical: '/request' },
};

const one = (value) => ((Array.isArray(value) ? value[0] : value) || '').slice(0, 120);

export default async function RequestPage({ searchParams }) {
  const params = await searchParams;
  const item = one(params.item);
  const size = one(params.size).slice(0, 60);
  return (
    <div className="shop-shell shop-section request-page">
      <div className="request-intro">
        <p className="shop-kicker">Ask Neerza</p>
        <h1>Want something we don’t have?</h1>
        <p>Tell us the product. We’ll check if we can get it and reply on your phone.</p>
        <ol>
          <li><span>1</span> Tell us what you want</li>
          <li><span>2</span> We check with our supplier</li>
          <li><span>3</span> We call or message you, and you pick it up in {store.area.split(',')[0]}</li>
        </ol>
      </div>
      <RequestForm key={`${item}|${size}`} item={item} size={size} />
    </div>
  );
}
