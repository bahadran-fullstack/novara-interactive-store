/** کمک‌کننده‌های مسیر و قالب‌بندی — همه با احترام به `base` گیت‌هاب پیجز. */
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** "/shop" یا "images/x.webp" را به مسیر مطلقِ درست تبدیل می‌کند. */
export const url = (path: string): string => `${base}/${path.replace(/^\//, '')}`;

/** ۴۸۵۰۰۰۰ → «۴٬۸۵۰٬۰۰۰ تومان» */
export const money = (value: number): string =>
  `${new Intl.NumberFormat('fa-IR').format(Math.round(value))} تومان`;

/** فقط عدد فارسی، بدون واحد */
export const num = (value: number): string =>
  new Intl.NumberFormat('fa-IR').format(Math.round(value));

/** ۱۴۰۵ آبان ۵ — تاریخ شمسی */
export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );
