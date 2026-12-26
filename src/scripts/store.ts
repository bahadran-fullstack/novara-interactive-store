/**
 * NOVARA — client store
 * Tiny, dependency-free persistence layer for cart / wishlist / compare.
 * Everything is stored in localStorage and mirrored to the DOM via events.
 */

export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categorySlug: string;
  price: number;
  compareAt?: number;
  image: string;
  gallery: string[];
  colors: { name: string; hex: string }[];
  href: string;
  rating: number;
  reviews: number;
  badge?: string | null;
  stock: number;
  highlights: string[];
  materials: string[];
}

export interface CartItem {
  id: string;
  qty: number;
  color: string;
}

export interface Coupon {
  code: string;
  kind: 'percent' | 'amount';
  value: number;
  label: string;
}

const KEY_CART = 'novara:cart:v1';
const KEY_WISH = 'novara:wishlist:v1';
const KEY_CMP = 'novara:compare:v1';
const KEY_COUPON = 'novara:coupon:v1';

export const COUPONS: Coupon[] = [
  { code: 'NOVARA10', kind: 'percent', value: 10, label: '10% welcome discount' },
  { code: 'STUDIO25', kind: 'percent', value: 25, label: 'Studio friends — 25% off' },
  { code: 'SHIP50', kind: 'amount', value: 50, label: '$50 off orders over $300' },
];

const listeners = new Set<() => void>();

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(): void {
  listeners.forEach((fn) => fn());
  window.dispatchEvent(new CustomEvent('novara:change'));
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / private mode — fail silently */
  }
  emit();
}

/* ---------------- catalogue ---------------- */

let catalogCache: CatalogItem[] | null = null;

export function catalog(): CatalogItem[] {
  if (catalogCache) return catalogCache;
  const node = document.getElementById('novara-catalog');
  if (!node?.textContent) return (catalogCache = []);
  try {
    catalogCache = JSON.parse(node.textContent) as CatalogItem[];
  } catch {
    catalogCache = [];
  }
  return catalogCache;
}

export function findItem(id: string): CatalogItem | undefined {
  return catalog().find((p) => p.id === id);
}

/* ---------------- cart ---------------- */

export function getCart(): CartItem[] {
  return read<CartItem[]>(KEY_CART, []).filter((l) => findItem(l.id));
}

export function addToCart(id: string, qty = 1, color?: string): void {
  const item = findItem(id);
  if (!item) return;
  const cart = getCart();
  const existing = cart.find(
    (l) => l.id === id && (!color || l.color === color),
  );
  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    cart.push({ id, qty: Math.max(1, qty), color: color ?? item.colors[0]?.name ?? 'Default' });
  }
  write(KEY_CART, cart);
}

export function removeFromCart(id: string, color?: string): void {
  write(
    KEY_CART,
    getCart().filter((l) => !(l.id === id && (!color || l.color === color))),
  );
}

export function setQty(id: string, qty: number, color?: string): void {
  const cart = getCart();
  const line = cart.find((l) => l.id === id && (!color || l.color === color));
  if (!line) return;
  if (qty <= 0) {
    removeFromCart(id, color);
    return;
  }
  line.qty = Math.min(99, qty);
  write(KEY_CART, cart);
}

export function clearCart(): void {
  write(KEY_CART, []);
}

export function cartCount(): number {
  return getCart().reduce((n, l) => n + l.qty, 0);
}

export function cartSubtotal(): number {
  return getCart().reduce((sum, l) => {
    const item = findItem(l.id);
    return sum + (item ? item.price * l.qty : 0);
  }, 0);
}

export function getCoupon(): Coupon | null {
  return read<Coupon | null>(KEY_COUPON, null);
}

export function applyCoupon(code: string): { ok: boolean; message: string } {
  const clean = code.trim().toUpperCase();
  const found = COUPONS.find((c) => c.code === clean);
  if (!found) return { ok: false, message: 'That code is not valid.' };
  if (found.code === 'SHIP50' && cartSubtotal() < 300)
    return { ok: false, message: 'SHIP50 needs a $300 subtotal.' };
  write(KEY_COUPON, found);
  return { ok: true, message: `${found.code} applied — ${found.label}.` };
}

export function clearCoupon(): void {
  write(KEY_COUPON, null);
}

export function discountAmount(): number {
  const coupon = getCoupon();
  if (!coupon) return 0;
  const subtotal = cartSubtotal();
  if (coupon.kind === 'percent') return Math.round((subtotal * coupon.value) / 100);
  return Math.min(coupon.value, subtotal);
}

export function shippingCost(): number {
  const subtotal = cartSubtotal();
  if (subtotal === 0) return 0;
  return subtotal >= 250 ? 0 : 18;
}

export function cartTotal(): number {
  return Math.max(0, cartSubtotal() - discountAmount() + shippingCost());
}

/* ---------------- wishlist ---------------- */

export function getWishlist(): string[] {
  return read<string[]>(KEY_WISH, []);
}

export function isWished(id: string): boolean {
  return getWishlist().includes(id);
}

export function toggleWishlist(id: string): boolean {
  const list = getWishlist();
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
  write(KEY_WISH, list);
  return idx < 0;
}

/* ---------------- compare ---------------- */

const COMPARE_MAX = 4;

export function getCompare(): string[] {
  return read<string[]>(KEY_CMP, []);
}

export function inCompare(id: string): boolean {
  return getCompare().includes(id);
}

export function toggleCompare(id: string): { added: boolean; full: boolean } {
  const list = getCompare();
  const idx = list.indexOf(id);
  if (idx >= 0) {
    list.splice(idx, 1);
    write(KEY_CMP, list);
    return { added: false, full: false };
  }
  if (list.length >= COMPARE_MAX) return { added: false, full: true };
  list.push(id);
  write(KEY_CMP, list);
  return { added: true, full: false };
}

export function clearCompare(): void {
  write(KEY_CMP, []);
}

/* ---------------- helpers ---------------- */

export const money = (value: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
