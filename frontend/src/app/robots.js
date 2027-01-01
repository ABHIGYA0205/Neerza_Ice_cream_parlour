import { store } from '@/lib/store';

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/cart', '/wishlist', '/account'] },
    sitemap: `${store.url}/sitemap.xml`,
  };
}
