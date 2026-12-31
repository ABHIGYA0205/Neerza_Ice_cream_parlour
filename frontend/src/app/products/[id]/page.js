import { notFound } from 'next/navigation';
import ProductDetail from '@/components/products/ProductDetail';
import { combineCatalog, enrichLiveProduct, getProductPhoto, rangeProducts } from '@/data/catalog';
import { getShop } from '@/lib/shop-data';

async function findProduct(params) {
  const [{ id }, shop] = await Promise.all([params, getShop()]);
  const range = rangeProducts.find((product) => product._id === id);
  const live = shop?.products.find((product) => product._id === id);
  return { id, shop, product: range || (live && enrichLiveProduct(live)) || null };
}

export async function generateMetadata({ params }) {
  const { product } = await findProduct(params);
  if (!product) return { title: 'Product | Neerza Amul Ice Cream Parlour' };
  const title = `${product.name}${product.quantity ? ` (${product.quantity})` : ''} | Neerza, Jaipur`;
  const description = product.description || `${product.name} at Neerza Amul Ice Cream Parlour, Mansarovar, Jaipur.`;
  return { title, description, openGraph: { title, description, images: [getProductPhoto(product).src] } };
}

export default async function ProductPage({ params }) {
  const { id, shop, product } = await findProduct(params);
  if (shop?.hidden.includes(id) || (!product && id.startsWith('range-'))) notFound();
  const related = product
    ? combineCatalog(shop?.products || [], shop?.hidden).filter((entry) =>
      entry._id !== id && entry.category?.slug === product.category?.slug &&
      (!product.format || !entry.format || product.format === entry.format)).slice(0, 4)
    : [];
  return <ProductDetail key={id} id={id} initialProduct={product} related={related} />;
}
