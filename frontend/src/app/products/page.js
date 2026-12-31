import Catalog from '@/components/products/Catalog';
import { catalogDepartments } from '@/data/catalog';
import { getShop } from '@/lib/shop-data';

const one = (value) => (Array.isArray(value) ? value[0] : value) || '';

export async function generateMetadata({ searchParams }) {
  const slug = one((await searchParams).category);
  const department = catalogDepartments.find((entry) => entry.slug === slug);
  if (department) {
    return {
      title: `Amul ${department.name.toLowerCase()} in Mansarovar, Jaipur | Neerza`,
      description: `See Amul ${department.name.toLowerCase()} at Neerza Amul Ice Cream Parlour in Mansarovar, Jaipur. Order for pickup, or ask for what you can’t find.`,
      alternates: { canonical: `/products?category=${department.slug}` },
    };
  }
  return {
    title: 'Ice cream, dairy & more | Neerza Amul Parlour, Jaipur',
    description: 'See what is in the freezer at Neerza Amul Ice Cream Parlour in Mansarovar, Jaipur, and ask for any Amul product you cannot find.',
    // Searches and sorting show the same products, so Google should list one page.
    alternates: { canonical: '/products' },
  };
}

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
