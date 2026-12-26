/**
 * NOVARA — global interaction layer
 * Cursor, magnetic buttons, reveals, drawer, toasts, quick view, badges.
 * Deliberately dependency-free (GSAP is reserved for the scroll choreography).
 */
import {
  addToCart,
  cartCount,
  cartSubtotal,
  cartTotal,
  catalog,
  discountAmount,
  findItem,
  getCart,
  getWishlist,
  isWished,
  money,
  removeFromCart,
  setQty,
  shippingCost,
  subscribe,
  toggleCompare,
  toggleWishlist,
  getCompare,
} from './store';

const reduceMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const finePointer = (): boolean =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------ toast */
let toastStack: HTMLElement | null = null;

export function toast(message: string): void {
  if (!toastStack) {
    toastStack = document.createElement('div');
    toastStack.className = 'toast-stack';
    toastStack.setAttribute('role', 'status');
    toastStack.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastStack);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<i></i><span>${message}</span>`;
  toastStack.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('is-out');
    window.setTimeout(() => el.remove(), 420);
  }, 2600);
}

/* ---------------------------------------------------------------- badges */
function updateBadges(): void {
  const count = cartCount();
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
    el.textContent = String(count);
    el.classList.toggle('is-on', count > 0);
  });
  const wishCount = getWishlist().length;
  document.querySelectorAll<HTMLElement>('[data-wish-count]').forEach((el) => {
    el.textContent = String(wishCount);
    el.classList.toggle('is-on', wishCount > 0);
  });
  const cmpCount = getCompare().length;
  document.querySelectorAll<HTMLElement>('[data-compare-count]').forEach((el) => {
    el.textContent = String(cmpCount);
    el.classList.toggle('is-on', cmpCount > 0);
  });
}

/* ---------------------------------------------------------------- drawer */
function drawerEl(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-drawer]');
}

export function openDrawer(): void {
  renderDrawer();
  drawerEl()?.classList.add('is-open');
  document.querySelector('[data-scrim]')?.classList.add('is-open');
  document.body.classList.add('is-locked');
}

export function closeDrawer(): void {
  drawerEl()?.classList.remove('is-open');
  document.querySelector('[data-scrim]')?.classList.remove('is-open');
  document.body.classList.remove('is-locked');
}

function lineItemHTML(id: string, qty: number, color: string): string {
  const item = findItem(id);
  if (!item) return '';
  return `
    <div class="line-item" data-line="${item.id}">
      <img src="${item.image}" alt="${item.name}" width="62" height="78" loading="lazy" decoding="async" />
      <div>
        <a class="line-item__name" href="${item.href}">${item.name}</a>
        <div class="line-item__opt">${color}</div>
        <div class="qty">
          <button type="button" data-qty="-1" data-id="${item.id}" data-color="${color}" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button type="button" data-qty="1" data-id="${item.id}" data-color="${color}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="line-item__price">${money(item.price * qty)}</div>
        <button type="button" class="line-item__remove" data-remove="${item.id}" data-color="${color}">Remove</button>
      </div>
    </div>`;
}

export function renderDrawer(): void {
  const body = document.querySelector<HTMLElement>('[data-drawer-body]');
  const foot = document.querySelector<HTMLElement>('[data-drawer-foot]');
  if (!body || !foot) return;
  const cart = getCart();
  if (!cart.length) {
    body.innerHTML = `
      <div class="drawer__empty">
        <p class="eyebrow">Your bag is empty</p>
        <p style="max-width:26ch">Nothing chosen yet. The collection is small on purpose.</p>
        <a class="btn btn--ghost" href="${basePrefix()}/shop">Browse objects</a>
      </div>`;
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = cart.map((l) => lineItemHTML(l.id, l.qty, l.color)).join('');
  foot.innerHTML = `
    <div class="drawer__row"><span class="eyebrow">Subtotal</span><strong>${money(cartSubtotal())}</strong></div>
    <div class="drawer__row"><span class="eyebrow">Shipping</span><span class="mono">${shippingCost() === 0 ? 'Free' : money(shippingCost())}</span></div>
    <a class="btn btn--block" href="${basePrefix()}/checkout">Checkout <span class="btn__arrow">→</span></a>
    <a class="btn btn--ghost btn--block" href="${basePrefix()}/cart">View bag</a>`;
}

function basePrefix(): string {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="novara-base"]');
  return meta?.content ?? '';
}

/* -------------------------------------------------------------- quick view */
function quickView(id: string): void {
  const modal = document.querySelector<HTMLElement>('[data-modal]');
  if (!modal) return;
  const item = findItem(id);
  if (!item) return;
  const panel = modal.querySelector<HTMLElement>('[data-modal-content]');
  if (!panel) return;
  panel.innerHTML = `
    <div class="modal__media"><img src="${item.gallery[0] ?? item.image}" alt="${item.name}" width="720" height="900" /></div>
    <div class="stack">
      <span class="eyebrow">${item.category}</span>
      <h3 class="d3 display" style="margin:0">${item.name}</h3>
      <p class="muted" style="font-size:14px">${item.tagline}</p>
      <div class="pdp__price">${money(item.price)}${item.compareAt ? `<s>${money(item.compareAt)}</s>` : ''}</div>
      <div class="pill-row">
        ${item.colors.map((c) => `<span class="tag"><i style="width:9px;height:9px;border-radius:99px;background:${c.hex};display:inline-block"></i>${c.name}</span>`).join('')}
      </div>
      <ul class="stack" style="gap:6px;font-size:13.5px;color:var(--ink-72)">
        ${item.highlights.slice(0, 3).map((h) => `<li>— ${h}</li>`).join('')}
      </ul>
      <div class="row">
        <button class="btn btn--coral" data-add-to-cart="${item.id}">Add to bag</button>
        <a class="btn btn--ghost" href="${item.href}">Full details</a>
      </div>
    </div>`;
  modal.classList.add('is-open');
  document.body.classList.add('is-locked');
  const focusable = modal.querySelector<HTMLElement>('[data-modal-close]');
  focusable?.focus();
}

function closeModal(): void {
  document.querySelector('[data-modal]')?.classList.remove('is-open');
  document.body.classList.remove('is-locked');
}

/* ---------------------------------------------------------------- cursor */
function initCursor(): void {
  if (!finePointer() || reduceMotion()) return;
  const ring = document.querySelector<HTMLElement>('[data-cursor]');
  const dot = document.querySelector<HTMLElement>('[data-cursor-dot]');
  if (!ring || !dot) return;
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let raf = 0;

  const loop = (): void => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
    raf = window.requestAnimationFrame(loop);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!raf) loop();
      document.body.classList.add('cursor-on');
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor-label], a, button');
      const label = target?.getAttribute('data-cursor-label') ?? '';
      ring.classList.toggle('is-active', Boolean(label));
      const labelEl = ring.querySelector<HTMLElement>('.cursor__label');
      if (labelEl) labelEl.textContent = label;
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', () => {
    document.body.classList.remove('cursor-on');
  });

  // invert cursor over dark sections
  const darkSections = '[data-dark]';
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const isDark = true;
          ring.classList.toggle('is-dark', isDark);
          dot.classList.toggle('is-dark', isDark);
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  document.querySelectorAll(darkSections).forEach((el) => io.observe(el));
}

/* ---------------------------------------------------------------- reveals */
function initReveals(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!items.length) return;

  const reveal = (el: HTMLElement): void => {
    if (el.classList.contains('is-in')) return;
    const delay = Number(el.dataset.revealDelay ?? 0);
    window.setTimeout(() => el.classList.add('is-in'), delay);
  };

  if (reduceMotion()) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  // rect-based rather than IntersectionObserver: clip-path / pinned sections
  // made IO unreliable here, and this stays deterministic while scrolling fast.
  let queued = false;
  const check = (): void => {
    queued = false;
    const vh = window.innerHeight;
    items.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > -40) reveal(el);
    });
  };
  const schedule = (): void => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(check);
  };

  check();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('novara:ready', schedule);
  window.setTimeout(check, 1200);
}

/* -------------------------------------------------------------- magnetic */
function initMagnetic(): void {
  if (!finePointer() || reduceMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic || 18);
    el.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1)';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * strength;
      const y = ((e.clientY - r.top) / r.height - 0.5) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate3d(0,0,0)';
    });
  });
}

/* ------------------------------------------------------------------ tilt */
function initTilt(): void {
  if (!finePointer() || reduceMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    const max = Number(card.dataset.tilt || 7);
    const inner = card.querySelector<HTMLElement>('[data-tilt-inner]') ?? card;
    card.style.perspective = '900px';
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg) translateZ(0)`;
      inner.style.transition = 'transform .1s linear';
    });
    card.addEventListener('pointerleave', () => {
      inner.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)';
      inner.style.transform = 'rotateY(0) rotateX(0)';
    });
  });
}

/* ------------------------------------------------------------- add to cart */
function bindCommerce(): void {
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;

    const add = t.closest<HTMLElement>('[data-add-to-cart]');
    if (add) {
      const id = add.dataset.addToCart!;
      const color = add.dataset.color;
      addToCart(id, 1, color);
      const item = findItem(id);
      toast(`${item?.name ?? 'Item'} added to bag`);
      if (add.dataset.openDrawer === 'true') openDrawer();
      else renderDrawer();
      return;
    }

    const wish = t.closest<HTMLElement>('[data-wish]');
    if (wish) {
      const id = wish.dataset.wish!;
      const added = toggleWishlist(id);
      wish.classList.toggle('is-on', added);
      wish.setAttribute('aria-pressed', String(added));
      toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
      return;
    }

    const cmp = t.closest<HTMLElement>('[data-compare]');
    if (cmp) {
      const id = cmp.dataset.compare!;
      const res = toggleCompare(id);
      if (res.full) {
        toast('Compare holds four objects');
        return;
      }
      cmp.classList.toggle('is-on', res.added);
      toast(res.added ? 'Added to compare' : 'Removed from compare');
      return;
    }

    const qv = t.closest<HTMLElement>('[data-quick-view]');
    if (qv) {
      quickView(qv.dataset.quickView!);
      return;
    }

    const qtyBtn = t.closest<HTMLElement>('[data-qty]');
    if (qtyBtn) {
      const id = qtyBtn.dataset.id!;
      const color = qtyBtn.dataset.color;
      const delta = Number(qtyBtn.dataset.qty);
      const line = getCart().find((l) => l.id === id && (!color || l.color === color));
      if (line) setQty(id, line.qty + delta, color);
      renderDrawer();
      document.dispatchEvent(new CustomEvent('novara:cart-updated'));
      return;
    }

    const rm = t.closest<HTMLElement>('[data-remove]');
    if (rm) {
      removeFromCart(rm.dataset.remove!, rm.dataset.color);
      renderDrawer();
      document.dispatchEvent(new CustomEvent('novara:cart-updated'));
      toast('Removed from bag');
      return;
    }

    if (t.closest('[data-drawer-open]')) {
      e.preventDefault();
      openDrawer();
      return;
    }
    if (t.closest('[data-drawer-close]') || t.closest('[data-scrim]')) {
      closeDrawer();
      return;
    }
    if (t.closest('[data-modal-close]') || (e.target as HTMLElement) === document.querySelector('[data-modal]')) {
      closeModal();
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeModal();
      document.querySelector('[data-mobile-nav]')?.classList.remove('is-open');
      document.body.classList.remove('is-locked');
    }
  });
}

/* ----------------------------------------------------------------- header */
function initHeader(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;
  let last = window.scrollY;
  const onScroll = (): void => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const goingDown = y > last && y > 380;
    header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('is-locked'));
    last = y;
    const bar = document.querySelector<HTMLElement>('[data-progress]');
    if (bar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.querySelector<HTMLElement>('[data-menu-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-mobile-nav]');
  burger?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open') ?? false;
    document.body.classList.toggle('is-locked', open);
    burger.setAttribute('aria-expanded', String(open));
  });
}

/* ------------------------------------------------------------- preloader */
function initPreloader(): void {
  const el = document.querySelector<HTMLElement>('[data-preloader]');
  if (!el) {
    document.documentElement.removeAttribute('data-lock');
    return;
  }
  const bar = el.querySelector<HTMLElement>('[data-preloader-bar]');
  const pct = el.querySelector<HTMLElement>('[data-preloader-pct]');
  let value = 0;
  const tick = window.setInterval(() => {
    value = Math.min(100, value + Math.random() * 22 + 8);
    if (bar) bar.style.transform = `scaleX(${value / 100})`;
    if (pct) pct.textContent = `${Math.round(value)}%`;
    if (value >= 100) {
      window.clearInterval(tick);
      window.setTimeout(() => {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
        document.documentElement.removeAttribute('data-lock');
        try {
          sessionStorage.setItem('novara:seen', '1');
        } catch {
          /* ignore */
        }
        document.dispatchEvent(new CustomEvent('novara:ready'));
      }, 260);
    }
  }, 170);
}

/* -------------------------------------------------------------- newsletter */
function initForms(): void {
  document.querySelectorAll<HTMLFormElement>('[data-newsletter]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector<HTMLInputElement>('input[type="email"]');
      if (!input?.value || !input.checkValidity()) {
        toast('Please enter a valid email');
        input?.focus();
        return;
      }
      form.innerHTML = `<p class="eyebrow" style="color:var(--lavender)">✳ Welcome to the studio</p><p style="font-family:var(--font-display);font-size:1.4rem">Look out for a letter on Thursday.</p>`;
      toast('Subscribed — see you Thursday');
    });
  });

  document.querySelectorAll<HTMLElement>('[data-fake-submit]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = form.querySelector<HTMLElement>('[data-form-note]');
      if (note) {
        note.textContent = 'Demo form — nothing was sent. Everything else on this site really works.';
        note.style.color = 'var(--coral)';
      }
      toast('Demo form submitted');
    });
  });
}

/* ---------------------------------------------------------------- tickers */
function initMarqueeSpeed(): void {
  // keep the marquee at a constant pixel speed regardless of content width
  document.querySelectorAll<HTMLElement>('.marquee__track').forEach((track) => {
    const w = track.scrollWidth / 2;
    const speed = Number(track.dataset.speed || 60); // px per second
    track.style.setProperty('--speed', `${Math.max(12, w / speed)}s`);
  });
}

/* ------------------------------------------------------------------- boot */
export function initGlobal(): void {
  initHeader();
  initCursor();
  initReveals();
  initMagnetic();
  initTilt();
  bindCommerce();
  initPreloader();
  initForms();
  initMarqueeSpeed();
  renderDrawer();
  updateBadges();
  subscribe(() => {
    updateBadges();
    renderDrawer();
  });
  document.querySelectorAll<HTMLElement>('[data-wish]').forEach((el) => {
    const on = isWished(el.dataset.wish!);
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', String(on));
  });
  document.querySelectorAll<HTMLElement>('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
  // expose a couple of helpers for page-level scripts
  (window as unknown as Record<string, unknown>).NOVARA = { toast, openDrawer, closeDrawer, money };
}

export { catalog, cartTotal, discountAmount, money, toast as notify };
