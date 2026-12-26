/**
 * NOVARA — scroll choreography (GSAP + ScrollTrigger)
 * Each section is given its own behaviour on purpose: nothing repeats the same
 * fade-up twice. Heavy timelines are skipped for reduced-motion visitors.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const fa = (n: number): string => new Intl.NumberFormat('fa-IR').format(n);
const faPad = (n: number): string => fa(n).padStart(2, '۰');

function heroIntro(): void {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const lines = hero.querySelectorAll('.hero__title .line > span');
  const bits = hero.querySelectorAll('[data-hero-fade]');

  if (reduce) {
    gsap.set([lines, bits], { clearProps: 'all' });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.fromTo(
    lines,
    { yPercent: 118, rotate: 3 },
    { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.1 },
    0,
  )
    .fromTo(
      bits,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.07 },
      0.35,
    )
    .fromTo(
      '[data-hero-canvas]',
      { opacity: 0, scale: 1.12 },
      { opacity: 1, scale: 1, duration: 2.2, ease: 'power3.out' },
      0,
    );

  // hero drifts up + fades as you leave, giving the bento grid the stage
  gsap.to('[data-hero-content]', {
    yPercent: -14,
    opacity: 0.25,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
}

function horizontalRail(): void {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  if (!rail || reduce) return;
  const track = rail.querySelector<HTMLElement>('[data-rail-track]');
  if (!track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: rail,
        start: 'top top',
        end: () => `+=${distance() + window.innerHeight * 0.4}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      gsap.set(track, { clearProps: 'transform' });
    };
  });
}

function parallax(): void {
  if (reduce) return;
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const strength = Number(el.dataset.parallax || 12);
    gsap.fromTo(
      el,
      { yPercent: -strength / 2 },
      {
        yPercent: strength / 2,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('[data-parallax-scope]') ?? el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  });

  document.querySelectorAll<HTMLElement>('[data-drift]').forEach((row) => {
    const dir = row.dataset.drift === 'left' ? -1 : 1;
    gsap.fromTo(
      row,
      { xPercent: dir * 3 },
      {
        xPercent: dir * -12,
        ease: 'none',
        scrollTrigger: {
          trigger: row.closest('section') ?? row,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      },
    );
  });
}

function storyChapters(): void {
  const story = document.querySelector('[data-story]');
  if (!story || reduce) return;
  const images = story.querySelectorAll<HTMLElement>('[data-story-img]');
  const chapters = story.querySelectorAll<HTMLElement>('[data-story-chapter]');
  const counter = story.querySelector<HTMLElement>('[data-story-count]');
  if (!images.length || !chapters.length) return;

  const setActive = (index: number): void => {
    images.forEach((img, i) => img.classList.toggle('is-active', i === index));
    chapters.forEach((ch, i) => ch.classList.toggle('is-active', i === index));
    if (counter) counter.textContent = `${faPad(index + 1)} / ${faPad(chapters.length)}`;
  };
  setActive(0);

  chapters.forEach((chapter, i) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: 'top 62%',
      end: 'bottom 40%',
      onEnter: () => setActive(i),
      onEnterBack: () => setActive(i),
    });
  });

  // gentle Ken-Burns on the active image
  gsap.to(images, {
    scale: 1.08,
    ease: 'none',
    scrollTrigger: {
      trigger: story,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
}

function showcase(): void {
  const section = document.querySelector('[data-showcase]');
  if (!section) return;
  const spots = section.querySelectorAll<HTMLElement>('[data-hotspot]');
  spots.forEach((spot, i) => {
    if (reduce) {
      spot.classList.add('is-in');
      return;
    }
    ScrollTrigger.create({
      trigger: spot,
      start: 'top 88%',
      onEnter: () => window.setTimeout(() => spot.classList.add('is-in'), i * 120),
    });
  });
}

function sectionTone(): void {
  // cross-fade the page background as dark/light sections trade places,
  // so scrolling feels like walking through rooms rather than sliding panels.
  if (reduce) return;
  const toneSections = document.querySelectorAll<HTMLElement>('[data-tone]');
  toneSections.forEach((section) => {
    const tone = section.dataset.tone as 'dark' | 'light';
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter: () => bodyTone(tone),
      onEnterBack: () => bodyTone(tone),
    });
  });
}

function bodyTone(tone: 'dark' | 'light'): void {
  document.body.dataset.tone = tone;
}

function splitHeadlines(): void {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (el.dataset.split === 'done') return;
    const text = el.textContent ?? '';
    const words = text.split(/(\s+)/);
    el.innerHTML = words
      .map((word) =>
        /^\s+$/.test(word)
          ? ' '
          : `<span class="split-word"><span class="split-word__in">${word}</span></span>`,
      )
      .join('');
    el.dataset.split = 'done';
    const inners = el.querySelectorAll('.split-word__in');
    gsap.set(inners, { yPercent: 108, opacity: 0 });
    if (reduce) {
      gsap.set(inners, { yPercent: 0, opacity: 1 });
      return;
    }
    gsap.to(inners, {
      yPercent: 0,
      opacity: 1,
      duration: 1.15,
      ease: 'expo.out',
      stagger: 0.035,
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });
}

function counters(): void {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.countSuffix ?? '';
    if (reduce) {
      el.textContent = `${fa(target)}${suffix}`;
      return;
    }
    const state = { value: 0 };
    gsap.to(state, {
      value: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
      onUpdate: () => {
        el.textContent = `${fa(Math.round(state.value))}${suffix}`;
      },
    });
  });
}

export function initMotion(): void {
  if (!document.querySelector('[data-reveal], [data-hero], [data-rail]')) {
    // still run cheap bits on inner pages
  }
  heroIntro();
  horizontalRail();
  parallax();
  storyChapters();
  showcase();
  sectionTone();
  splitHeadlines();
  counters();

  if (!reduce) {
    window.setTimeout(() => ScrollTrigger.refresh(), 600);
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
}
