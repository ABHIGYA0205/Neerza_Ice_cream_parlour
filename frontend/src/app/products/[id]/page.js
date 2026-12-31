import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import ProductDetail from '@/components/products/ProductDetail';
import { canOrder, combineCatalog, enrichLiveProduct, getProductPhoto, rangeProducts } from '@/data/catalog';
import { getShop } from '@/lib/shop-data';
import { store } from '@/lib/store';
import { getDiscountedPrice } from '@/lib/utils';

async function findProduct(params) {
  const [{ id }, shop] = await Promise.all([params, getShop()]);
  const range = rangeProducts.find((product) => product._id === id);
  const live = shop?.products.find((product) => product._id === id);
  return { id, shop, product: range || (live && enrichLiveProduct(live)) || null };
}

export async function generateMetadata({ params }) {
  const { product } = await findProduct(params);
  if (!product) return { title: 'Product | Neerza Amul Ice Cream Parlour', robots: 'noindex' };
  const title = `${product.name}${product.quantity ? ` (${product.quantity})` : ''} | Neerza, Jaipur`;
  const place = 'Neerza Amul Ice Cream Parlour, Mansarovar, Jaipur';
  const description = product.rangeOnly
    ? `Want ${product.name}? Ask ${place}, and we’ll tell you if we can get it.`
    : `${product.description ? `${product.description} ` : ''}Pick up ${product.name} at ${place}.`;
  return { title, description, alternates: { canonical: `/products/${product._id}` }, openGraph: { title, description, images: [getProductPhoto(product).src] } };
}

// Price and availability for Google. Only for products really sold in the shop.
const productDetails = (product) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  image: new URL(getProductPhoto(product).src, store.url).href,
  ...(product.description && { description: product.description }),
  brand: { '@type': 'Brand', name: product.brand || 'Amul' },
  offers: {
    '@type': 'Offer',
    url: `${store.url}/products/${product._id}`,
    price: getDiscountedPrice(product.price, product.discount),
    priceCurrency: 'INR',
    availability: `https://schema.org/${canOrder(product) ? 'InStock' : 'OutOfStock'}`,
    seller: { '@id': `${store.url}/#shop` },
  },
});

export default async function ProductPage({ params }) {
  const { id, shop, product } = await findProduct(params);
  if (shop?.hidden.includes(id) || (!product && id.startsWith('range-'))) notFound();
  const related = product
    ? combineCatalog(shop?.products || [], shop?.hidden).filter((entry) =>
      entry._id !== id && entry.category?.slug === product.category?.slug &&
      (!product.format || !entry.format || product.format === entry.format)).slice(0, 4)
    : [];
  return (
    <>
      {product && !product.rangeOnly && <JsonLd data={productDetails(product)} />}
      <ProductDetail key={id} id={id} initialProduct={product} related={related} />
    </>
  );
}
