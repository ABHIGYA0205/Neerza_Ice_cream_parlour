import { catalogDepartments, combineCatalog } from '@/data/catalog';
import { getShop } from '@/lib/shop-data';
import { store } from '@/lib/store';

export const revalidate = 3600;

// The list of pages Google should know about. Removed products drop out.
export default async function sitemap() {
  const shop = await getShop();
  const page = (path, more) => ({ url: `${store.url}${path}`, ...more });
  return [
    page('/', { changeFrequency: 'daily', priority: 1 }),
    page('/products', { changeFrequency: 'daily', priority: 0.9 }),
    page('/request', { priority: 0.6 }),
    page('/privacy', { priority: 0.1 }),
    ...catalogDepartments.map(({ slug }) => page(`/products?category=${slug}`, { changeFrequency: 'weekly', priority: 0.7 })),
    ...combineCatalog(shop?.products || [], shop?.hidden || []).map((product) => page(`/products/${product._id}`, {
      ...(product.updatedAt && { lastModified: product.updatedAt }),
      priority: product.rangeOnly ? 0.3 : 0.8,
    })),
  ];
}
