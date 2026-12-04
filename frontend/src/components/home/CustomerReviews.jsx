import { ExternalLink } from 'lucide-react';
import { store } from '@/lib/store';

export default function CustomerReviews() {
  return (
    <a className="shop-button shop-button-outline" href={store.reviews} target="_blank" rel="noopener noreferrer">
      Google reviews <ExternalLink size={17} aria-hidden="true" />
    </a>
  );
}
