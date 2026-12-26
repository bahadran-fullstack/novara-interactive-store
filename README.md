# NOVARA — Interactive Storefront

A design-showcase e-commerce experience: **Astro + TypeScript + three.js + GSAP**, with a
real-time 3D hero, a colour-configurable 3D product viewer, and a fully working
cart / wishlist / compare / search front-end backed by `localStorage`.

**Live:** https://bahadran-fullstack.github.io/novara-interactive-store/

## Highlights

- **WebGL hero** — a procedurally lit chrome composition; pointer parallax, scroll-driven camera, DPR caps, visibility-aware render loop, static frame for `prefers-reduced-motion`.
- **3D product configurator** — the Lumen Arc lamp modelled in three.js; the finish swatches in the UI change the actual material colour in real time.
- **Scroll choreography** — GSAP ScrollTrigger: pinned horizontal collections rail, sticky brand-story chapters with cross-fading imagery, parallax layers, word-split reveals, counters.
- **Store interactions** — add/remove, quantity, discounts, wishlist, compare (max 4), search, category filter, sorting, quick view, persisted across refresh.
- **14 page types** — home, shop, product, search, cart, wishlist, compare, checkout (demo), about, contact, journal index + article, login, account, FAQ, legal.
- **Performance** — local WebP imagery (no external image hosts), self-hosted subset fonts, code-split three/gsap chunks, lazy loading, no layout shift.

## Commands

```bash
npm install
npm run dev      # http://localhost:4321/novara-interactive-store/
npm run build    # astro check + astro build
npm run preview
```

## Notes

This is a demonstration storefront. No payment is processed and no order is dispatched.
Cart, wishlist, compare and demo orders live in your browser's `localStorage` only.
