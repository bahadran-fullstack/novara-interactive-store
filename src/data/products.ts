/**
 * NOVARA — catalogue data
 * All imagery is local, art-directed WebP. Paths are relative to the project base.
 */

export type CategorySlug = 'lighting' | 'ceramics' | 'textiles' | 'objects';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  colors: ColorOption[];
  materials: string[];
  rating: number;
  reviews: number;
  badge?: string;
  stock: number;
  description: string;
  highlights: string[];
  specs: Spec[];
  featured?: boolean;
  bestseller?: boolean;
  /** image file stems inside /images/products */
  images: { main: string; detail: string; wide: string; card: string };
}

export interface Category {
  slug: CategorySlug;
  name: string;
  index: string;
  blurb: string;
  cover: string;
  accent: string;
}

const img = (slug: string) => ({
  main: `images/products/${slug}-main.webp`,
  detail: `images/products/${slug}-detail.webp`,
  wide: `images/products/${slug}-wide.webp`,
  card: `images/products/${slug}-card.webp`,
});

export const categories: Category[] = [
  {
    slug: 'lighting',
    name: 'Lighting',
    index: '01',
    blurb: 'Soft, sculptural light sources that change the temperature of a room after dark.',
    cover: 'images/products/halo-globe-lamp-main.webp',
    accent: '#E8A33D',
  },
  {
    slug: 'ceramics',
    name: 'Ceramics & Glass',
    index: '02',
    blurb: 'Hand-finished stoneware and mouth-blown glass, each piece quietly imperfect.',
    cover: 'images/products/mono-sculptural-vase-main.webp',
    accent: '#B9A7F6',
  },
  {
    slug: 'textiles',
    name: 'Textiles',
    index: '03',
    blurb: 'Washed linen and undyed wool, woven slowly and softened for years of use.',
    cover: 'images/products/nimbus-wool-throw-main.webp',
    accent: '#C97B54',
  },
  {
    slug: 'objects',
    name: 'Objects',
    index: '04',
    blurb: 'Brass, ceramic and honest electronics — the small rituals of a considered home.',
    cover: 'images/products/orbit-brass-candleholder-main.webp',
    accent: '#7BA58C',
  },
];

export const categoryName = (slug: CategorySlug): string =>
  categories.find((c) => c.slug === slug)?.name ?? 'NOVARA';

export const products: Product[] = [
  {
    id: 'nv-01',
    slug: 'lumen-arc-table-lamp',
    name: 'Lumen Arc',
    tagline: 'Sculptural table lamp',
    category: 'lighting',
    price: 289,
    colors: [
      { name: 'Sand', hex: '#D9C7AE' },
      { name: 'Olive', hex: '#7C8064' },
      { name: 'Ink', hex: '#1B1917' },
    ],
    materials: ['Matte aluminium shade', 'Brushed brass stem', 'Travertine base'],
    rating: 4.9,
    reviews: 128,
    badge: 'New',
    stock: 12,
    featured: true,
    bestseller: true,
    description:
      'A single brass line holds a matte dome in mid-air. Lumen Arc throws a warm pool of light downward and a soft halo upward — designed to sit beside a chair, a bed or a long evening.',
    highlights: [
      'Dimmable in three steps with a touch ring',
      'Warm 2700K LED, 12W, fully replaceable',
      'Every travertine base has a different vein pattern',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 46 × Ø 28 cm' },
      { label: 'Cable', value: '2 m braided, in-line dimmer' },
      { label: 'Material', value: 'Aluminium / brass / travertine' },
      { label: 'Lead time', value: 'Ships in 2–3 days' },
    ],
    images: img('lumen-arc-table-lamp'),
  },
  {
    id: 'nv-02',
    slug: 'halo-globe-lamp',
    name: 'Halo Globe',
    tagline: 'Portable glass light',
    category: 'lighting',
    price: 145,
    compareAt: 175,
    colors: [
      { name: 'Amber', hex: '#E8A33D' },
      { name: 'Opal', hex: '#EFE7DA' },
      { name: 'Smoke', hex: '#6E6A65' },
    ],
    materials: ['Mouth-blown glass', 'Solid brass loop', 'USB-C charging dock'],
    rating: 4.8,
    reviews: 96,
    badge: 'Bestseller',
    stock: 24,
    featured: true,
    bestseller: true,
    description:
      'A glass sphere with a brass handle that goes wherever the evening goes: the balcony, the bath, the middle of the dinner table. Eighteen hours of light on one charge.',
    highlights: [
      '18 h runtime · 4 h to full charge',
      'Three intensities, warm 2500K glow',
      'Ships with a magnetic charging dock',
    ],
    specs: [
      { label: 'Dimensions', value: 'Ø 12 cm' },
      { label: 'Battery', value: '5200 mAh lithium-ion' },
      { label: 'Material', value: 'Borosilicate glass / brass' },
      { label: 'Lead time', value: 'Ships in 2–3 days' },
    ],
    images: img('halo-globe-lamp'),
  },
  {
    id: 'nv-03',
    slug: 'mono-sculptural-vase',
    name: 'Mono Vase',
    tagline: 'Sculptural stoneware vessel',
    category: 'ceramics',
    price: 165,
    colors: [
      { name: 'Chalk', hex: '#EFE7DA' },
      { name: 'Clay', hex: '#C97B54' },
    ],
    materials: ['Hand-thrown stoneware', 'Unglazed exterior', 'Sealed interior'],
    rating: 4.9,
    reviews: 74,
    badge: 'Handmade',
    stock: 8,
    featured: true,
    description:
      'Thrown one at a time, Mono keeps the mark of the hand: a slightly uneven rim, a soft belly, a matte skin that holds shadow like paper. Beautiful empty, better with one dry stem.',
    highlights: [
      'Thrown in small batches in Portugal',
      'Watertight, food-safe interior seal',
      'Each piece varies by a few millimetres',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 34 × Ø 18 cm' },
      { label: 'Weight', value: '2.1 kg' },
      { label: 'Material', value: 'Stoneware, matte glaze' },
      { label: 'Lead time', value: 'Ships in 3–5 days' },
    ],
    images: img('mono-sculptural-vase'),
  },
  {
    id: 'nv-04',
    slug: 'terra-travertine-bowl',
    name: 'Terra Bowl',
    tagline: 'Shallow travertine bowl',
    category: 'ceramics',
    price: 198,
    colors: [
      { name: 'Sand', hex: '#D9C7AE' },
      { name: 'Bone', hex: '#E7DED0' },
    ],
    materials: ['Solid travertine', 'Hand-honed surface', 'Natural stone sealer'],
    rating: 4.7,
    reviews: 41,
    stock: 6,
    bestseller: true,
    description:
      'Cut from a single block of Italian travertine and honed until it feels like warm skin. Hold fruit, keys, or nothing at all.',
    highlights: [
      'Cut from one solid block — no veneer',
      'Pores left open for texture, sealed against stains',
      'Weighted base keeps it planted',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 9 × Ø 32 cm' },
      { label: 'Weight', value: '3.4 kg' },
      { label: 'Material', value: 'Travertine' },
      { label: 'Lead time', value: 'Ships in 3–5 days' },
    ],
    images: img('terra-travertine-bowl'),
  },
  {
    id: 'nv-05',
    slug: 'ripple-glass-carafe',
    name: 'Ripple Carafe',
    tagline: 'Fluted glass carafe & tumbler',
    category: 'ceramics',
    price: 128,
    colors: [
      { name: 'Smoke', hex: '#6E6A65' },
      { name: 'Clear', hex: '#DCD7CE' },
    ],
    materials: ['Mouth-blown glass', 'Fluted wall', 'Dishwasher safe'],
    rating: 4.8,
    reviews: 63,
    stock: 30,
    description:
      'Rippled walls scatter whatever light is in the room into soft caustics on the table. Sold as a pair with a matching tumbler that nests on top.',
    highlights: [
      'Hand-blown — no two ripples identical',
      'Holds 1.1 L, comfortable one-hand pour',
      'Tumbler doubles as a lid',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 24 × Ø 10 cm' },
      { label: 'Capacity', value: '1.1 L' },
      { label: 'Material', value: 'Borosilicate glass' },
      { label: 'Lead time', value: 'Ships in 2–3 days' },
    ],
    images: img('ripple-glass-carafe'),
  },
  {
    id: 'nv-06',
    slug: 'nimbus-wool-throw',
    name: 'Nimbus Throw',
    tagline: 'Undyed wool throw',
    category: 'textiles',
    price: 245,
    colors: [
      { name: 'Oatmeal', hex: '#DCD0BC' },
      { name: 'Ash', hex: '#9A948B' },
      { name: 'Moss', hex: '#7C8064' },
    ],
    materials: ['100% undyed lambswool', 'Fringed edge', 'Woven in Scotland'],
    rating: 4.9,
    reviews: 152,
    badge: 'Bestseller',
    stock: 18,
    featured: true,
    bestseller: true,
    description:
      'Woven on hundred-year-old looms from wool that was never dyed, so the colour is the colour of the animal. Heavy enough to warm a sofa, light enough to wear.',
    highlights: [
      '1300 g of undyed lambswool',
      'Brushed twice for a cloud-soft hand',
      'Naturally temperature regulating',
    ],
    specs: [
      { label: 'Dimensions', value: '140 × 190 cm' },
      { label: 'Weight', value: '1.3 kg' },
      { label: 'Material', value: '100% lambswool' },
      { label: 'Care', value: 'Dry clean or hand wash cold' },
    ],
    images: img('nimbus-wool-throw'),
  },
  {
    id: 'nv-07',
    slug: 'linen-cloud-cushion',
    name: 'Cloud Cushion',
    tagline: 'Washed linen cushion',
    category: 'textiles',
    price: 89,
    colors: [
      { name: 'Taupe', hex: '#B6A595' },
      { name: 'Chalk', hex: '#EFE7DA' },
      { name: 'Ink', hex: '#1B1917' },
    ],
    materials: ['Washed European linen', 'Duck feather insert', 'Hidden zip'],
    rating: 4.6,
    reviews: 58,
    stock: 40,
    bestseller: true,
    description:
      'Linen washed four times until it collapses into softness. A knife edge keeps it looking considered rather than slouchy.',
    highlights: [
      'Pre-washed — no first-wash shrinkage',
      'Duck feather insert included',
      'Removable, washable cover',
    ],
    specs: [
      { label: 'Dimensions', value: '50 × 50 cm' },
      { label: 'Weight', value: '0.9 kg' },
      { label: 'Material', value: '100% European linen' },
      { label: 'Care', value: 'Machine wash 30°' },
    ],
    images: img('linen-cloud-cushion'),
  },
  {
    id: 'nv-08',
    slug: 'pebble-portable-speaker',
    name: 'Pebble Speaker',
    tagline: 'Portable acoustic speaker',
    category: 'objects',
    price: 219,
    colors: [
      { name: 'Charcoal', hex: '#3A3733' },
      { name: 'Sand', hex: '#D9C7AE' },
    ],
    materials: ['Recycled acoustic fabric', 'Anodised aluminium', 'Vegetable-tanned leather'],
    rating: 4.7,
    reviews: 87,
    badge: 'Award',
    stock: 15,
    featured: true,
    description:
      'A speaker shaped like something you would keep on a shelf anyway. 360° sound, a leather strap, and a single aluminium dial that does everything.',
    highlights: [
      '360° driver array with passive bass radiator',
      '20 h playtime, USB-C, Bluetooth 5.3',
      'One dial: power, volume, pairing',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 11 × Ø 9 cm' },
      { label: 'Battery', value: '20 h · USB-C fast charge' },
      { label: 'Material', value: 'Fabric / aluminium / leather' },
      { label: 'Warranty', value: '2 years' },
    ],
    images: img('pebble-portable-speaker'),
  },
  {
    id: 'nv-09',
    slug: 'aura-ceramic-diffuser',
    name: 'Aura Diffuser',
    tagline: 'Ceramic aroma diffuser',
    category: 'objects',
    price: 132,
    compareAt: 158,
    colors: [
      { name: 'Sand', hex: '#D9C7AE' },
      { name: 'Chalk', hex: '#EFE7DA' },
    ],
    materials: ['Unglazed ceramic shell', 'Ultrasonic core', 'Borosilicate glass reservoir'],
    rating: 4.5,
    reviews: 34,
    stock: 22,
    description:
      'Mist without the plastic. A quiet ultrasonic core hides inside an unglazed ceramic shell that keeps the object worth looking at when it is switched off.',
    highlights: [
      'Runs 8 h on one fill, whisper quiet',
      'No essential oil required',
      'Ceramic shell is replaceable, not disposable',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 14 × Ø 10 cm' },
      { label: 'Capacity', value: '200 ml' },
      { label: 'Material', value: 'Ceramic / glass' },
      { label: 'Warranty', value: '2 years' },
    ],
    images: img('aura-ceramic-diffuser'),
  },
  {
    id: 'nv-10',
    slug: 'orbit-brass-candleholder',
    name: 'Orbit Candleholder',
    tagline: 'Sculptural brass candleholder',
    category: 'objects',
    price: 118,
    colors: [
      { name: 'Brass', hex: '#C7A468' },
      { name: 'Blackened', hex: '#221F1C' },
    ],
    materials: ['Solid cast brass', 'Hand-polished', 'Living patina'],
    rating: 4.8,
    reviews: 29,
    badge: 'New',
    stock: 11,
    featured: true,
    description:
      'Two arms orbit a single weighted base, holding tapers at different heights. Cast in solid brass and left unpolished inside so it darkens the way brass should.',
    highlights: [
      'Solid cast brass, 1.2 kg',
      'Holds two standard taper candles',
      'Develops a living patina over time',
    ],
    specs: [
      { label: 'Dimensions', value: 'H 27 × W 19 cm' },
      { label: 'Weight', value: '1.2 kg' },
      { label: 'Material', value: 'Solid brass' },
      { label: 'Lead time', value: 'Ships in 2–3 days' },
    ],
    images: img('orbit-brass-candleholder'),
  },
];

export const featuredProducts = products.filter((p) => p.featured);
export const bestsellers = products.filter((p) => p.bestseller);

export const bySlug = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug);

export const related = (product: Product, limit = 4): Product[] =>
  products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const sameA = a.category === product.category ? 0 : 1;
      const sameB = b.category === product.category ? 0 : 1;
      return sameA - sameB || b.rating - a.rating;
    })
    .slice(0, limit);

export const priceRange = (): [number, number] => {
  const values = products.map((p) => p.price);
  return [Math.min(...values), Math.max(...values)];
};
