import Image from 'next/image';
import Link from 'next/link';
import { Clock3, MapPin, MessageCircle, MoveUpRight } from 'lucide-react';
import HeroBanner from '@/components/home/HeroBanner';
import FreezerPicks from '@/components/home/FreezerPicks';
import StoreInfo from '@/components/home/StoreInfo';
import PromoBanners from '@/components/home/PromoBanners';
import RequestBanner from '@/components/home/RequestBanner';
import OpenNow from '@/components/home/OpenNow';
import { catalogDepartments } from '@/data/catalog';
import { whatsappLink } from '@/lib/whatsapp';
import { getBanners, getShop } from '@/lib/shop-data';
import { store } from '@/lib/store';
import JsonLd from '@/components/JsonLd';

export const revalidate = 60;
export const metadata = { alternates: { canonical: '/' } };

const clock = (hour) => `${String(hour).padStart(2, '0')}:00`;

// Tells Google this is a real shop: where it is, when it opens, how to call.
const shopDetails = {
  '@context': 'https://schema.org',
  '@type': 'IceCreamShop',
  '@id': `${store.url}/#shop`,
  name: store.name,
  url: store.url,
  image: `${store.url}/images/catalog/amul-belgian-chocolate-tricone.png`,
  telephone: store.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Shop 69/396, Madhyam Marg, Mansarovar Sector 6',
    addressLocality: 'Jaipur',
    addressRegion: 'Rajasthan',
    postalCode: '302020',
    addressCountry: 'IN',
  },
  hasMap: store.directions,
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: clock(store.opensAt),
    closes: clock(store.closesAt),
  },
};

const dailyDairy = ['milk', 'butter', 'cheese', 'paneer', 'curd-dahi', 'lassi-beverages'];
const homeDepartments = dailyDairy.map((slug) => catalogDepartments.find((department) => department.slug === slug));

export default async function HomePage() {
  const [shop, banners] = await Promise.all([getShop(), getBanners()]);
  return (
    <>
      <JsonLd data={shopDetails} />
      <HeroBanner />
      <div className="shop-shell visit-bar">
        <a href="#about"><MapPin size={20} aria-hidden="true" /> Madhyam Marg, Mansarovar</a>
        <span><Clock3 size={20} aria-hidden="true" /> <OpenNow /></span>
        <a href={whatsappLink('Hi Neerza! I would like to ask about pickup.')} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={20} aria-hidden="true" /> WhatsApp pickup
        </a>
      </div>
      <FreezerPicks initialShop={shop} />
      <RequestBanner />
      <PromoBanners initialBanners={banners} />
      <section id="categories" className="shop-shell shop-section" aria-labelledby="dairy-title">
        <div className="shop-section-heading shop-scroll-reveal">
          <div><p className="shop-kicker">The dairy counter</p><h2 id="dairy-title">Everyday Amul.</h2></div>
          <Link className="shop-inline-link" href="/products">Browse the full range <MoveUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="shop-departments shop-scroll-grid">
          {homeDepartments.map((department) => (
            <Link href={`/products?category=${department.slug}`} className="department-tile" data-color={department.color} key={department.slug}>
              <div className="department-image">
                <Image src={department.image} alt="" fill sizes="(max-width: 640px) 28vw, (max-width: 900px) 28vw, 15vw" />
              </div>
              <span>{department.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <StoreInfo />
    </>
  );
}
