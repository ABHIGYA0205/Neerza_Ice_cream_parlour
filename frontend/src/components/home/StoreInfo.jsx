import Image from 'next/image';
import { Clock3, MapPin, MessageCircle, Phone } from 'lucide-react';
import CustomerReviews from './CustomerReviews';
import { store } from '@/lib/store';
import { whatsappLink } from '@/lib/whatsapp';

export default function StoreInfo() {
  return (
    <section id="about" className="shop-shell shop-section store-section" aria-labelledby="visit-title">
      <div className="store-image shop-scroll-reveal">
        <Image src="/images/amul.jpeg" alt="Neerza Amul ice cream parlour storefront in Mansarovar" fill sizes="(max-width: 760px) 100vw, 50vw" />
      </div>
      <div className="store-copy shop-scroll-reveal">
        <p className="shop-kicker">Visit Neerza</p>
        <h2 id="visit-title">See you in Mansarovar.</h2>
        <address className="store-contact">
          <span><MapPin size={20} aria-hidden="true" /> {store.address}</span>
          <span><Clock3 size={20} aria-hidden="true" /> {store.hours}</span>
          <a href={store.phoneHref}><Phone size={19} aria-hidden="true" /> {store.phone}</a>
        </address>
        <div className="hero-actions">
          <a className="shop-button shop-button-primary" href={store.directions} target="_blank" rel="noopener noreferrer">Get directions</a>
          <a className="shop-button shop-button-outline" href={whatsappLink('Hi Neerza! I have a question about pickup.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" /> WhatsApp</a>
          <CustomerReviews />
        </div>
      </div>
    </section>
  );
}
