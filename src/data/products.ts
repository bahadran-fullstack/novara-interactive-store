/**
 * NOVARA — داده‌های کاتالوگ (فارسی)
 * تمام تصاویر محلی و بهینه‌شده (WebP) هستند. قیمت‌ها به تومان.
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
  latin: string;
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
    name: 'روشنایی',
    index: '۰۱',
    blurb: 'چراغ‌هایی مجسمه‌گون که دمای اتاق را بعد از غروب عوض می‌کنند.',
    cover: 'images/products/halo-globe-lamp-main.webp',
    accent: '#E8A33D',
  },
  {
    slug: 'ceramics',
    name: 'سرامیک و شیشه',
    index: '۰۲',
    blurb: 'سفالِ لعاب‌مات و شیشه‌ی دمیده‌ی دستی؛ هر تکه کمی بی‌عیب‌تر از ماشین — و کمی ناقص‌تر از کامل.',
    cover: 'images/products/mono-sculptural-vase-main.webp',
    accent: '#B9A7F6',
  },
  {
    slug: 'textiles',
    name: 'منسوجات',
    index: '۰۳',
    blurb: 'کتان شسته و پشم رنگ‌نشده، آهسته بافته و برای سال‌ها نرم شده.',
    cover: 'images/products/nimbus-wool-throw-main.webp',
    accent: '#C97B54',
  },
  {
    slug: 'objects',
    name: 'اشیاء',
    index: '۰۴',
    blurb: 'برنج، سرامیک و الکترونیکِ صادق — آیین‌های کوچکِ یک خانه‌ی سنجیده.',
    cover: 'images/products/orbit-brass-candleholder-main.webp',
    accent: '#7BA58C',
  },
];

export const categoryName = (slug: CategorySlug): string =>
  categories.find((c) => c.slug === slug)?.name ?? 'نُوارا';

export const products: Product[] = [
  {
    id: 'nv-01',
    slug: 'lumen-arc-table-lamp',
    name: 'لومن آرک',
    latin: 'Lumen Arc',
    tagline: 'چراغ رومیزیِ مجسمه‌گون',
    category: 'lighting',
    price: 4850000,
    colors: [
      { name: 'شنی', hex: '#D9C7AE' },
      { name: 'زیتونی', hex: '#7C8064' },
      { name: 'دودی', hex: '#1B1917' },
    ],
    materials: ['کلاهک آلومینیوم مات', 'ساقه‌ی برنج برس‌خورده', 'پایه‌ی سنگ تراورتن'],
    rating: 4.9,
    reviews: 128,
    badge: 'تازه',
    stock: 12,
    featured: true,
    bestseller: true,
    description:
      'یک خطِ برنجی، کلاهکی مات را در هوا نگه می‌دارد. لومن آرک رو به پایین حوضچه‌ای گرم از نور می‌ریزد و رو به بالا هاله‌ای نرم؛ ساخته شده برای کنارِ یک صندلی، یک تخت، یا یک شبِ طولانی.',
    highlights: [
      'سه پله‌ی نور با حلقه‌ی لمسی',
      'ال‌ای‌دی ۲۷۰۰ کلوین، ۱۲ وات، کاملاً قابل تعویض',
      'هر پایه‌ی تراورتن رگه‌ای متفاوت دارد',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۴۶ × قطر ۲۸ سانتی‌متر' },
      { label: 'کابل', value: '۲ متر بافته با دیمر میان‌خط' },
      { label: 'جنس', value: 'آلومینیوم / برنج / تراورتن' },
      { label: 'ارسال', value: '۲ تا ۳ روز کاری' },
    ],
    images: img('lumen-arc-table-lamp'),
  },
  {
    id: 'nv-02',
    slug: 'halo-globe-lamp',
    name: 'هالو گلوب',
    latin: 'Halo Globe',
    tagline: 'چراغ شیشه‌ایِ قابل‌حمل',
    category: 'lighting',
    price: 2450000,
    compareAt: 2950000,
    colors: [
      { name: 'کهربایی', hex: '#E8A33D' },
      { name: 'شیری', hex: '#EFE7DA' },
      { name: 'دودی', hex: '#6E6A65' },
    ],
    materials: ['شیشه‌ی دمیده‌ی دهان', 'حلقه‌ی برنج توپر', 'پایه‌ی شارژ USB-C'],
    rating: 4.8,
    reviews: 96,
    badge: 'پرفروش',
    stock: 24,
    featured: true,
    bestseller: true,
    description:
      'یک کره‌ی شیشه‌ای با دستگیره‌ی برنجی که هرجا شب برود همراه می‌رود: بالکن، حمام، یا وسط میز شام. هجده ساعت روشنایی با یک بار شارژ.',
    highlights: [
      '۱۸ ساعت روشنایی · ۴ ساعت تا شارژ کامل',
      'سه شدت نور، گرمای ۲۵۰۰ کلوین',
      'پایه‌ی شارژ مغناطیسی همراهِ جعبه',
    ],
    specs: [
      { label: 'ابعاد', value: 'قطر ۱۲ سانتی‌متر' },
      { label: 'باتری', value: 'لیتیوم-یون ۵۲۰۰ میلی‌آمپرساعت' },
      { label: 'جنس', value: 'شیشه‌ی بروسیلیکات / برنج' },
      { label: 'ارسال', value: '۲ تا ۳ روز کاری' },
    ],
    images: img('halo-globe-lamp'),
  },
  {
    id: 'nv-03',
    slug: 'mono-sculptural-vase',
    name: 'مونو',
    latin: 'Mono Vase',
    tagline: 'گلدان دست‌سازِ سنگ‌نما',
    category: 'ceramics',
    price: 2790000,
    colors: [
      { name: 'گچی', hex: '#EFE7DA' },
      { name: 'رُسی', hex: '#C97B54' },
    ],
    materials: ['سفال دست‌ساز', 'بدنه‌ی بی‌لعاب', 'داخلِ آب‌بند'],
    rating: 4.9,
    reviews: 74,
    badge: 'دست‌ساز',
    stock: 8,
    featured: true,
    description:
      'مونو یکی‌یکی روی چرخ سفالگری ساخته می‌شود و ردِ دست را نگه می‌دارد: لبه‌ای کمی ناهموار، شکمی نرم، پوستی مات که سایه را مثل کاغذ نگه می‌دارد. خالی زیباست، با یک ساقه‌ی خشک زیباتر.',
    highlights: [
      'در تیراژ کم و در پرتغال ساخته می‌شود',
      'داخل آب‌بند و مناسب گل تازه',
      'هر قطعه چند میلی‌متر با دیگری فرق دارد',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۳۴ × قطر ۱۸ سانتی‌متر' },
      { label: 'وزن', value: '۲.۱ کیلوگرم' },
      { label: 'جنس', value: 'سفال، لعاب مات' },
      { label: 'ارسال', value: '۳ تا ۵ روز کاری' },
    ],
    images: img('mono-sculptural-vase'),
  },
  {
    id: 'nv-04',
    slug: 'terra-travertine-bowl',
    name: 'ترا',
    latin: 'Terra Bowl',
    tagline: 'کاسه‌ی کم‌عمق تراورتن',
    category: 'ceramics',
    price: 3350000,
    colors: [
      { name: 'شنی', hex: '#D9C7AE' },
      { name: 'استخوانی', hex: '#E7DED0' },
    ],
    materials: ['تراورتن یک‌پارچه', 'سطوح دست‌سای', 'پوشش ضدلک طبیعی'],
    rating: 4.7,
    reviews: 41,
    stock: 6,
    bestseller: true,
    description:
      'از یک بلوکِ کاملِ تراورتن ایتالیایی بریده و تا جایی ساییده شده که مثل پوستِ گرم لمس شود. میوه بریزید داخلش، کلید، یا هیچ.',
    highlights: [
      'از یک بلوک یک‌پارچه — بدون روکش',
      'منافذ باز برای بافت، بسته‌شده در برابر لک',
      'پایه‌ی سنگین، سر جایش می‌ماند',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۹ × قطر ۳۲ سانتی‌متر' },
      { label: 'وزن', value: '۳.۴ کیلوگرم' },
      { label: 'جنس', value: 'تراورتن' },
      { label: 'ارسال', value: '۳ تا ۵ روز کاری' },
    ],
    images: img('terra-travertine-bowl'),
  },
  {
    id: 'nv-05',
    slug: 'ripple-glass-carafe',
    name: 'ریپل',
    latin: 'Ripple Carafe',
    tagline: 'کاراف و لیوان شیشه‌ای',
    category: 'ceramics',
    price: 2150000,
    colors: [
      { name: 'دودی', hex: '#6E6A65' },
      { name: 'شفاف', hex: '#DCD7CE' },
    ],
    materials: ['شیشه‌ی دمیده‌ی دستی', 'دیواره‌ی شیاردار', 'قابل شست‌وشو در ماشین'],
    rating: 4.8,
    reviews: 63,
    stock: 30,
    description:
      'دیواره‌های موج‌دار، نوری که در اتاق هست را به نقش‌های نرم روی میز می‌شکنند. همراه با یک لیوان هم‌خانواده که روی دهانه می‌نشیند.',
    highlights: [
      'دمیده‌ی دستی — هیچ دو موجی یکسان نیست',
      'گنجایش ۱.۱ لیتر، ریختن راحت با یک دست',
      'لیوان روی کاراف درپوش می‌شود',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۲۴ × قطر ۱۰ سانتی‌متر' },
      { label: 'گنجایش', value: '۱.۱ لیتر' },
      { label: 'جنس', value: 'شیشه‌ی بروسیلیکات' },
      { label: 'ارسال', value: '۲ تا ۳ روز کاری' },
    ],
    images: img('ripple-glass-carafe'),
  },
  {
    id: 'nv-06',
    slug: 'nimbus-wool-throw',
    name: 'نیمبوس',
    latin: 'Nimbus Throw',
    tagline: 'پتوی پشمِ رنگ‌نشده',
    category: 'textiles',
    price: 4150000,
    colors: [
      { name: 'جو دوسر', hex: '#DCD0BC' },
      { name: 'خاکستری', hex: '#9A948B' },
      { name: 'خزه', hex: '#7C8064' },
    ],
    materials: ['۱۰۰٪ پشم بره‌ی رنگ‌نشده', 'لبه‌ی ریشه‌دار', 'بافته در اسکاتلند'],
    rating: 4.9,
    reviews: 152,
    badge: 'پرفروش',
    stock: 18,
    featured: true,
    bestseller: true,
    description:
      'روی دستگاه‌های بافندگی صدساله از پشمی بافته می‌شود که هرگز رنگ نشده؛ پس رنگش همان رنگِ حیوان است. به‌قدری سنگین که مبل را گرم کند، به‌قدری سبک که روی دوش بیندازید.',
    highlights: [
      '۱۳۰۰ گرم پشم بره‌ی رنگ‌نشده',
      'دو بار برس‌خورده تا مثل ابر نرم شود',
      'تنظیم دمای طبیعی بدن',
    ],
    specs: [
      { label: 'ابعاد', value: '۱۴۰ × ۱۹۰ سانتی‌متر' },
      { label: 'وزن', value: '۱.۳ کیلوگرم' },
      { label: 'جنس', value: '۱۰۰٪ پشم بره' },
      { label: 'نگهداری', value: 'خشک‌شویی یا شست‌وشوی دستی با آب سرد' },
    ],
    images: img('nimbus-wool-throw'),
  },
  {
    id: 'nv-07',
    slug: 'linen-cloud-cushion',
    name: 'کلود',
    latin: 'Cloud Cushion',
    tagline: 'کوسن کتانِ شسته',
    category: 'textiles',
    price: 1490000,
    colors: [
      { name: 'خاکی', hex: '#B6A595' },
      { name: 'گچی', hex: '#EFE7DA' },
      { name: 'دودی', hex: '#1B1917' },
    ],
    materials: ['کتان اروپایی شسته', 'الیاف پر قو', 'زیپ مخفی'],
    rating: 4.6,
    reviews: 58,
    stock: 40,
    bestseller: true,
    description:
      'کتانی که چهار بار شسته شده تا به نرمی تسلیم شود. لبه‌ی تیز باعث می‌شود مرتب به‌نظر برسد، نه شلخته.',
    highlights: [
      'پیش‌شسته — بدون آب‌رفتگی در شست‌وشوی اول',
      'الیاف پر همراه کوسن',
      'رویه‌ی جدا‌شدنی و قابل شست‌وشو',
    ],
    specs: [
      { label: 'ابعاد', value: '۵۰ × ۵۰ سانتی‌متر' },
      { label: 'وزن', value: '۰.۹ کیلوگرم' },
      { label: 'جنس', value: '۱۰۰٪ کتان اروپایی' },
      { label: 'نگهداری', value: 'شست‌وشو با ماشین، ۳۰ درجه' },
    ],
    images: img('linen-cloud-cushion'),
  },
  {
    id: 'nv-08',
    slug: 'pebble-portable-speaker',
    name: 'پبل',
    latin: 'Pebble Speaker',
    tagline: 'اسپیکر قابل‌حمل',
    category: 'objects',
    price: 3690000,
    colors: [
      { name: 'زغالی', hex: '#3A3733' },
      { name: 'شنی', hex: '#D9C7AE' },
    ],
    materials: ['پارچه‌ی آکوستیک بازیافتی', 'آلومینیوم آنودایز', 'چرم دباغی گیاهی'],
    rating: 4.7,
    reviews: 87,
    badge: 'برگزیده',
    stock: 15,
    featured: true,
    description:
      'اسپیکری به شکل چیزی که هر حالا روی طاقچه نگه می‌داشتید. صدای ۳۶۰ درجه، یک بند چرمی، و یک پیچ آلومینیومی که همه‌کار می‌کند.',
    highlights: [
      'آرایه‌ی درایور ۳۶۰ درجه با رادیاتور باس',
      '۲۰ ساعت پخش، USB-C، بلوتوث ۵.۳',
      'یک پیچ: روشن‌کردن، صدا، اتصال',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۱۱ × قطر ۹ سانتی‌متر' },
      { label: 'باتری', value: '۲۰ ساعت · شارژ سریع USB-C' },
      { label: 'جنس', value: 'پارچه / آلومینیوم / چرم' },
      { label: 'ضمانت', value: '۲ سال' },
    ],
    images: img('pebble-portable-speaker'),
  },
  {
    id: 'nv-09',
    slug: 'aura-ceramic-diffuser',
    name: 'آورا',
    latin: 'Aura Diffuser',
    tagline: 'دیفیوزر سرامیکی',
    category: 'objects',
    price: 2250000,
    compareAt: 2690000,
    colors: [
      { name: 'شنی', hex: '#D9C7AE' },
      { name: 'گچی', hex: '#EFE7DA' },
    ],
    materials: ['بدنه‌ی سرامیک بی‌لعاب', 'هسته‌ی اولتراسونیک', 'مخزن شیشه‌ی بروسیلیکات'],
    rating: 4.5,
    reviews: 34,
    stock: 22,
    description:
      'مه، بدون پلاستیک. هسته‌ی آرامِ اولتراسونیک داخل پوسته‌ی سرامیکِ بی‌لعاب پنهان است تا حتی وقتی خاموش است، ارزش نگاه‌کردن داشته باشد.',
    highlights: [
      '۸ ساعت کار با یک بار پر کردن، تقریباً بی‌صدا',
      'بدون نیاز به اسانس',
      'پوسته‌ی سرامیکی قابل تعویض است، نه دورانداختنی',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۱۴ × قطر ۱۰ سانتی‌متر' },
      { label: 'گنجایش', value: '۲۰۰ میلی‌لیتر' },
      { label: 'جنس', value: 'سرامیک / شیشه' },
      { label: 'ضمانت', value: '۲ سال' },
    ],
    images: img('aura-ceramic-diffuser'),
  },
  {
    id: 'nv-10',
    slug: 'orbit-brass-candleholder',
    name: 'اوربیت',
    latin: 'Orbit Candleholder',
    tagline: 'شمعدان مجسمه‌گون برنجی',
    category: 'objects',
    price: 1990000,
    colors: [
      { name: 'برنجی', hex: '#C7A468' },
      { name: 'سیاه‌شده', hex: '#221F1C' },
    ],
    materials: ['برنج ریختگی توپر', 'پرداخت دستی', 'پاتینای زنده'],
    rating: 4.8,
    reviews: 29,
    badge: 'تازه',
    stock: 11,
    featured: true,
    description:
      'دو بازو حول یک پایه‌ی سنگین می‌چرخند و شمع‌ها را در دو ارتفاع نگه می‌دارند. از برنج توپر ریخته و داخلش پرداخت‌نشده رها شده تا همان‌طور که باید تیره شود.',
    highlights: [
      'برنج توپر ریختگی، ۱.۲ کیلوگرم',
      'نگه‌دارنده‌ی دو شمع باریک',
      'در طول زمان پاتینا می‌گیرد',
    ],
    specs: [
      { label: 'ابعاد', value: 'ارتفاع ۲۷ × عرض ۱۹ سانتی‌متر' },
      { label: 'وزن', value: '۱.۲ کیلوگرم' },
      { label: 'جنس', value: 'برنج توپر' },
      { label: 'ارسال', value: '۲ تا ۳ روز کاری' },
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
