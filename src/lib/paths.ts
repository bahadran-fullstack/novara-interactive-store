/** Path helpers so every asset + link respects the Astro `base` (GitHub Pages subpath). */
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Turn "/shop" or "images/x.webp" into a base-aware absolute path. */
export const url = (path: string): string => `${base}/${path.replace(/^\//, '')}`;

export const money = (value: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
