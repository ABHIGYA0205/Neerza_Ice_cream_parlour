import Catalog from '@/components/products/Catalog';
import { getShop } from '@/lib/shop-data';

export const metadata = {
  title: 'Ice cream, dairy & more | Neerza Amul Parlour, Jaipur',
  description: 'See what is in the freezer at Neerza Amul Ice Cream Parlour in Mansarovar, Jaipur, and ask for any Amul product you cannot find.',
};

const one = (value) => (Array.isArray(value) ? value[0] : value) || '';

export default async function ProductsPage({ searchParams }) {
  const [params, shop] = await Promise.all([searchParams, getShop()]);
  const filters = {
    search: one(params.search),
    category: one(params.category),
    format: one(params.format),
    sort: one(params.sort),
  };
  return <Catalog key={JSON.stringify(filters)} filters={filters} initialShop={shop} />;
}
