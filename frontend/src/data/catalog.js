import { catalogPackPhotos } from './catalog-pack-photos.js';
import { smallPhotos } from './small-photos.js';

const AMUL = 'https://amul.com/products';
const AMUL_SHOP = 'https://shop.amul.com/en/browse/';
const DAIRY_SOURCE = 'https://www.sursagardairy.com/Product/Category?categoryId=3';
const ICE_CREAM_SOURCE = 'https://www.sursagardairy.com/Product/Category?categoryId=1';
const ICE_CREAM_IMAGE = '/images/catalog/ice-cream-4.webp';
const rangeImage = (key) => `/images/catalog/range/${key}.webp`;

export const catalogDepartments = [
  { slug: 'ice-creams', name: 'Ice cream', image: ICE_CREAM_IMAGE, color: 'pistachio' },
  { slug: 'milk', name: 'Milk', image: '/images/milk.jpeg', color: 'blue' },
  { slug: 'butter', name: 'Butter', image: '/images/butter.jpeg', color: 'yellow' },
  { slug: 'cheese', name: 'Cheese', image: '/images/cheese.jpeg', color: 'peach' },
  { slug: 'paneer', name: 'Paneer', image: '/images/paneer.jpeg', color: 'blue' },
  { slug: 'ghee', name: 'Ghee', image: '/images/ghee.jpeg', color: 'yellow' },
  { slug: 'curd-dahi', name: 'Curd & dahi', image: '/images/dahi.jpeg', color: 'pistachio' },
  { slug: 'lassi-beverages', name: 'Lassi & drinks', image: '/images/lassi.jpeg', color: 'rose' },
  { slug: 'chocolates', name: 'Chocolate', image: '/images/chocalates.jpeg', color: 'rose' },
  { slug: 'cookies', name: 'Cookies & bakery', image: '/images/cookies.jpeg', color: 'peach' },
  { slug: 'sweets', name: 'Sweets & mithai', image: '/images/sweets.jpeg', color: 'yellow' },
  { slug: 'cream', name: 'Cream', image: '/images/Cream.jpeg', color: 'blue' },
  { slug: 'frozen-foods', name: 'Frozen foods', color: 'pistachio' },
  { slug: 'milk-powder', name: 'Milk powder', color: 'yellow' },
  { slug: 'protein', name: 'High protein', color: 'pistachio' },
  { slug: 'organic', name: 'Organic groceries', color: 'peach' },
  { slug: 'snacks-pantry', name: 'Snacks & pantry', image: '/images/cookies.jpeg', color: 'rose' },
];

export const iceCreamFormats = [
  ['cones', 'Cones'],
  ['kulfi', 'Kulfi'],
  ['cups', 'Cups'],
  ['tubs', 'Tubs & family packs'],
  ['bars', 'Bars & more'],
];

const departments = new Map(catalogDepartments.map((department) => [department.slug, department]));
const localPackPhotos = {
  'belgian-chocolate-tricone': '/images/catalog/amul-belgian-chocolate-tricone.png',
  'chocolate-tricone': '/images/catalog/neerza-ice-cream-7.webp',
  'pista-kulfi': '/images/catalog/neerza-ice-cream-4.webp',
  'sugar-free-anjir-cup': '/images/catalog/neerza-ice-cream-3.webp',
  'dark-chocolate-tricone': '/images/catalog/neerza-ice-cream-2.webp',
  'sugar-free-kesar-badam-cup': '/images/catalog/neerza-ice-cream-1.webp',
  'slim-n-trim-milk': '/images/catalog/dairy-11.webp',
  'rabri': '/images/catalog/dairy-9.webp',
  'probiotic-tadka-chaas': '/images/catalog/dairy-8.webp',
  'masti-spiced-buttermilk': '/images/catalog/dairy-7.webp',
  'premium-buttermilk': '/images/catalog/dairy-4.webp',
  'shakti-standardised-milk': '/images/catalog/dairy-3.webp',
  'taaza-toned-milk': '/images/catalog/dairy-2.webp',
  'gold-full-cream-milk': '/images/catalog/dairy-1.webp',
  'taaza-long-life-toned-milk': '/images/taaza.jpeg',
  'pasteurised-table-butter': '/images/butter.jpeg',
  'garlic-herbs-butter': '/images/garlic.jpeg',
  'processed-cheese-block': '/images/cheese.jpeg',
  'diced-mozzarella-cheese': '/images/diced.jpeg',
  'fresh-paneer': '/images/catalog/dairy-6.webp',
  'pure-ghee': '/images/catalog/dairy-10.webp',
  'masti-dahi': '/images/catalog/dairy-5.webp',
  'mango-lassi': '/images/lassi.jpeg',
  'kool-badam-milk': '/images/badam.jpeg',
  '55-dark-chocolate': '/images/chocalates.jpeg',
  chocominis: '/images/chocominis.jpeg',
  'chocolate-cookies': '/images/cookies.jpeg',
  'fresh-cream': '/images/Cream.jpeg',
  'organic-whole-wheat-atta': '/images/Atta.jpeg',
};

const productGroups = [
  {
    category: 'ice-creams', format: 'cones', source: ICE_CREAM_SOURCE,
    products: [
      ['Blackcurrant TriCone', '120 mL', 2, 'Blackcurrant ice cream in a crisp cone.'],
      ['Butterscotch TriCone', '120 mL', 4, 'Butterscotch ice cream with a crisp cone.', 'Butter Scotch Cone'],
      ['Chocolate TriCone', '', null, 'Chocolate ice cream in a crisp cone.', 'Amul Chocolate Cone'],
      ['Dark Chocolate TriCone', '', null, 'A deep cocoa flavour in a crisp cone.', 'Amul Dark Chocolate Cone'],
      ['Belgian Chocolate TriCone'],
      ['Choco Crunch TriCone'],
      ['Coffee Gold TriCone'],
      ['Kesar Pista TriCone'],
      ['Pista Badam TriCone'],
    ],
  },
  {
    category: 'ice-creams', format: 'kulfi', source: ICE_CREAM_SOURCE,
    products: [
      ['Pista Kulfi', '60 mL', null, 'A pistachio-flavoured frozen classic on a stick.'],
      ['Badshahi Kulfi', '60 mL', 19],
      ['Mawa Malai Kulfi', '60 mL', 22],
      ['Punjabi Kulfi Gold', '60 mL', 23],
      ['Rajbhog Kulfi'],
      ['Rajasthani Kulfi'],
      ['Kashmiri Kulfi'],
      ['Ratnagiri Kulfi'],
    ],
  },
  {
    category: 'ice-creams', format: 'cups', source: ICE_CREAM_SOURCE,
    products: [
      ['Chocolate Brownie Cup', '125 mL', 8, 'Chocolate ice cream with a brownie-inspired flavour.', 'Choclate Brownie Cup'],
      ['Butterscotch Bliss Cup', '125 mL', 6],
      ['Cookies & Cream Cup', '125 mL', 9],
      ['Golden Pearl Cup', '125 mL', 10],
      ['Khatta Meetha Cup', '125 mL', 11],
      ['Rajbhog Cup', '125 mL', 12],
      ['Shalimar Cup', '125 mL', 13],
      ['American Nuts Cup', '125 mL', 14],
      ['Shahi Anjir Cup', '125 mL', 15],
      ['Sugar Free Vanilla Cup', '125 mL', 16],
      ['Sugar Free Kesar Badam Cup', '125 mL', null, '', 'Amul sugarfree kesar badam cup'],
      ['Sugar Free Anjir Cup', '125 mL', null, '', 'Sugar free Anjir'],
      ['Crème Rich Almond Fudge Cup', '125 mL'],
      ['Crème Rich Chocolate Fudge Cup', '125 mL'],
      ['Crème Rich Caramel Cup', '125 mL'],
      ['Lactose Free Vanilla Royale Cup', '125 mL'],
    ],
  },
  {
    category: 'ice-creams', format: 'tubs', source: ICE_CREAM_SOURCE,
    products: [
      ['Tru Tender Coconut Ice Cream Tub', '', 1],
      ['Tru Lovely Litchi Ice Cream Tub', '', 3],
      ['Tru Chikoo Charm Ice Cream Tub', '', 5],
      ['Tru Berry Dazzle Ice Cream Tub', '', 7],
      ['Butterscotch Bliss Ice Cream Tub', '2 L', 17],
      ['Vanilla Royale Ice Cream Tub', '2 L', 18],
      ['Vanilla Magic Ice Cream Tub'],
      ['Chocolate Brownie Ice Cream Tub'],
      ['Fruit ’N’ Nut Fantasy Ice Cream Tub'],
      ['Butterscotch Gold Ice Cream Tub'],
      ['Roasted Almond Ice Cream Tub'],
      ['King Alphonso Ice Cream Tub'],
      ['Sky Scooper Cookie Overload Ice Cream Tub'],
      ['Ice Malai Ice Cream Tub'],
    ],
  },
  {
    category: 'ice-creams', format: 'bars', source: ICE_CREAM_SOURCE,
    products: [
      ['Probiotic Chocobar', '60 mL', 20],
      ['Mango Duetz', '60 mL', 21],
      ['Frostik', '70 mL', 24],
      ['EPIC Choco Almond Bar'],
      ['EPIC Choco Truffle Bar'],
      ['Ice Cream Sandwich'],
      ['Cassata'],
    ],
  },
  {
    category: 'milk',
    products: [
      ['Gold Full Cream Milk'], ['Taaza Toned Milk'], ['Shakti Standardised Milk'],
      ['Slim ’n’ Trim Milk'], ['Cow Milk'], ['A2 Gir Cow Milk'], ['Moti Long-Life Milk', '450 mL'],
      ['Lactose Free Milk', '250 mL'], ['Calci+ Milk', '250 mL or 1 L'], ['Taaza Long-Life Toned Milk'],
    ],
  },
  {
    category: 'butter',
    products: [['Pasteurised Table Butter'], ['Unsalted Butter'], ['Garlic & Herbs Butter'], ['Lite Bread Spread']],
  },
  {
    category: 'cheese',
    products: [
      ['Processed Cheese Block'], ['Processed Cheese Slices'], ['Processed Cheese Cubes'],
      ['Mozzarella Pizza Cheese'], ['Diced Mozzarella Cheese'], ['Diced Cheese Blend'],
      ['Cheddar Cheese'], ['Gouda Cheese'], ['Emmental Cheese'], ['Plain Cheese Spread'], ['Cheese Sauce'],
    ],
  },
  {
    category: 'paneer',
    products: [['Fresh Paneer'], ['Malai Paneer'], ['High Protein Paneer', '400 g']],
  },
  {
    category: 'ghee', source: AMUL_SHOP + 'ghee',
    products: [
      ['Pure Ghee'], ['Cow Ghee'], ['Buffalo Ghee'], ['Gir Cow Ghee', '500 mL'],
      ['Brown Ghee', '500 mL'], ['A2 Gir Cow Ghee'],
    ],
  },
  {
    category: 'curd-dahi',
    products: [
      ['Masti Dahi'], ['Probiotic Dahi'], ['Meetha Dahi'], ['Premium Dahi'],
      ['High Protein Dahi'], ['Masti Spiced Buttermilk'],
    ],
  },
  {
    category: 'lassi-beverages', source: AMUL_SHOP + 'beverages',
    products: [
      ['Plain Lassi'], ['Mango Lassi'], ['Rose Lassi'], ['Premium Buttermilk'], ['Kool Badam Milk'],
      ['Kool Kesar Milk'], ['Kool Elaichi Milk'], ['Kool Rose Milk'], ['Kool Café Cold Coffee'],
      ['Kool Café Mocha'], ['Velvett Chocolate Drink', '180 mL'], ['Kool Milkshake Chocolate'],
      ['Kool Milkshake Strawberry'], ['Kool Milkshake Vanilla'], ['Probiotic Tadka Chaas'], ['Tru Mango Fruit Drink'],
      ['Tru Guava Fruit Drink'], ['Tru Orange Fruit Drink'], ['Tru Apple Fruit Drink'],
    ],
  },
  {
    category: 'chocolates', source: AMUL_SHOP + 'chocolates',
    products: [
      ['Milk Chocolate', '150 g'], ['55% Dark Chocolate', '150 g'], ['Bitter 75% Chocolate', '150 g'],
      ['Bitter 90% Chocolate', '150 g'], ['Tropical Orange 55% Dark Chocolate', '150 g'],
      ['Fruit ’N’ Nut 55% Dark Chocolate', '150 g'], ['Raisin & Almond Milk Chocolate', '150 g'],
      ['Hazelnut Dark Chocolate', '150 g'], ['Belgian Chocolate', '125 g'],
      ['India Origin Dark Chocolate', '125 g'], ['Velvett Milk Chocolate', '150 g'],
      ['Chocominis', '250 g'], ['Almondo Chocolate-Coated Almonds', '200 g'], ['Chocolate Syrup', '650 g'],
    ],
  },
  {
    category: 'cookies', source: AMUL_SHOP + 'tea-and-snacks',
    products: [
      ['Butter Cookies', '300 g'], ['Chocolate Cookies', '300 g'], ['Cheese Cookies', '150 g'],
      ['Butter Cake Chocolate Walnut', '150 g'], ['Butter Cake Fruit & Nut'],
    ],
  },
  {
    category: 'sweets', source: AMUL_SHOP + 'sweets',
    products: [
      ['Gulab Jamun'], ['Rasgulla'], ['Kaju Katli'], ['Motichoor Laddoo'],
      ['Milk Cake'], ['Rabri'], ['Kesar Peda'], ['Shrikhand Kesar'], ['Amrakhand'],
    ],
  },
  {
    category: 'cream', source: AMUL_SHOP + 'fresh-cream',
    products: [['Fresh Cream', '250 mL or 1 L'], ['Whipping Cream', '1 L'], ['Half & Half Cream']],
  },
  {
    category: 'frozen-foods',
    products: [
      ['Frozen Cheese Pizza'], ['Frozen Margherita Pizza'], ['Frozen Aloo Tikki'], ['Frozen French Fries'],
    ],
  },
  {
    category: 'milk-powder',
    products: [['Amulya Dairy Whitener'], ['Whole Milk Powder'], ['Mithai Mate Condensed Milk']],
  },
  {
    category: 'protein', source: AMUL_SHOP + 'protein',
    products: [
      ['Whey Protein', '32 g sachet'], ['Chocolate Whey Protein', '34 g sachet'], ['High Protein Milk', '250 mL'],
      ['High Protein Plain Lassi', '200 mL'], ['High Protein Rose Lassi', '200 mL'],
      ['High Protein Buttermilk', '200 mL'], ['High Protein Cubes', '190 g'],
      ['Kool Protein Milkshake Vanilla', '180 mL'], ['Kool Protein Milkshake Kesar', '180 mL'],
      ['Kool Protein Milkshake Chocolate', '180 mL'], ['Kool Protein Milkshake Arabica Coffee', '180 mL'],
      ['High Protein Wheat Flour'],
    ],
  },
  {
    category: 'organic', source: AMUL_SHOP + 'organic',
    products: [
      ['Organic Whole Wheat Atta'], ['Organic Besan', '500 g'], ['Organic Bajra Flour', '500 g'],
      ['Organic Chana Dal', '500 g'], ['Organic Toor Dal'], ['Organic Moong Dal'],
      ['Organic Sugar', '1 kg'], ['Organic Almonds', '250 g'], ['Organic Basmati Rice'],
    ],
  },
  {
    category: 'snacks-pantry', source: AMUL_SHOP + 'tea-and-snacks',
    products: [
      ['Ghee Khakhra Jiralu Masala', '35 g or 200 g'], ['Butter Khakhra'], ['Masala Chai Instant Tea Mix', '14 g sachet'],
      ['Pro Chocolate Malt Beverage Mix'], ['Peanut Spread'],
    ],
  },
];

function slugify(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const rangeProducts = productGroups.flatMap(({ category, format, source = AMUL, products }) =>
  products.map(([name, quantity = '', imageNumber, description = '', alias]) => {
    const hasBrand = /^amulya\b/i.test(name);
    const key = slugify(name);
    const additionalPhoto = catalogPackPhotos[key];
    const packImage = imageNumber ? `/images/catalog/ice-cream-${imageNumber}.webp` :
      localPackPhotos[key] || additionalPhoto?.image;
    return {
      _id: `range-${category}-${key}`,
      name: hasBrand ? name : `Amul ${name}`,
      brand: hasBrand ? name.split(' ')[0] : 'Amul',
      quantity,
      format,
      category: departments.get(category),
      images: [packImage || rangeImage(format || category)],
      imageIsRange: !packImage,
      description,
      source: additionalPhoto?.source ||
        (imageNumber ? source : packImage?.includes('/dairy-') ? DAIRY_SOURCE : category === 'ice-creams' ? AMUL : source),
      rangeOnly: true,
      alias,
    };
  })
);

const rangeById = new Map(rangeProducts.map((product) => [product._id, product]));

export function getProductPhoto(product) {
  const listing = product.rangeOnly ? rangeById.get(product._id) || product : product;
  const category = listing.category?.slug;
  const fallback = rangeImage(listing.format || (departments.has(category) ? category : 'cones'));
  const exactOrRangeImage = listing.images?.[0];
  const src = exactOrRangeImage || fallback;
  return {
    src,
    isRange: !exactOrRangeImage || Boolean(listing.imageIsRange),
    smallSize: smallPhotos[src],
  };
}

const productKey = (value) => value.toLowerCase()
  .replace(/^amul\s+/, '')
  .replace(/\b\d+(?:\.\d+)?\s*(?:ml|g|kg|l)\b/g, '')
  .replace(/[^a-z0-9]/g, '');

// Category names typed in admin that mean one of the departments above.
const categoryAliases = {
  'cookies-biscuits': 'cookies',
  'sweets-mithai': 'sweets',
  'high-protein': 'protein',
  'organic-groceries': 'organic',
};
export const departmentSlug = (slug) => categoryAliases[slug] || slug;

function findRangeMatch(product) {
  const key = productKey(product.name);
  return rangeProducts.find((entry) =>
    entry.category.slug === product.category?.slug &&
    (productKey(entry.name) === key || (entry.alias && productKey(entry.alias) === key)) &&
    (!entry.quantity || !product.quantity || entry.alias ||
      entry.quantity.replace(/\s/g, '').toLowerCase() === product.quantity.replace(/\s/g, '').toLowerCase())
  );
}

export function enrichLiveProduct(live) {
  const product = live.category
    ? { ...live, category: { ...live.category, slug: departmentSlug(live.category.slug) } }
    : live;
  const range = findRangeMatch(product);
  if (!range) return product;
  return {
    ...product,
    name: range.name,
    images: product.images?.length ? product.images : range.images,
    imageIsRange: !product.images?.length && range.imageIsRange,
    description: product.description || range.description,
    category: { ...range.category, ...product.category },
    format: range.format,
    rangeId: range._id,
  };
}

/** What customers see: products that are switched on, then the rest of the range. */
export function combineCatalog(liveProducts, hidden = []) {
  const live = liveProducts.map(enrichLiveProduct);
  const skip = new Set([...hidden, ...live.map((product) => product.rangeId)]);
  return [
    ...live.filter((product) => product.availability !== false),
    ...rangeProducts.filter((product) => !skip.has(product._id)),
  ];
}

/** Range items the shop has not turned into products of its own. */
export function unlistedRange(liveProducts) {
  const listed = new Set(liveProducts.map((product) => enrichLiveProduct(product).rangeId));
  return rangeProducts.filter((product) => !listed.has(product._id));
}

export function canOrder(product) {
  return !product.rangeOnly && product.availability && product.stock > 0 && Number.isFinite(product.price);
}
