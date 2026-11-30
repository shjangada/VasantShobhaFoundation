import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Reactive reduced-motion flag. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

/**
 * Adds `.is-in` to the element once it enters the viewport (once). Content is visible
 * by default; CSS only hides `.reveal` when `html.js` is set, and the stylesheet's
 * reduced-motion block undoes it entirely.
 */
export function useReveal({ threshold = 0.18, rootMargin = '0px 0px -8% 0px' } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }),
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);
  return ref;
}

/* One shared, rAF-throttled scroll loop for every scroll-linked effect on the page. */
const subscribers = new Set();
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    subscribers.forEach((fn) => fn());
  });
}
function subscribe(fn) {
  if (subscribers.size === 0) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  };
}

/**
 * Writes `--p` (0 → 1) on the element: how far the element has travelled through the
 * viewport. `mode: 'leave'` = 0 while its top is at the viewport top, 1 once its bottom has left.
 * `mode: 'cross'` = 0 when it enters at the bottom, 1 when it exits at the top.
 * Only runs while the element is near the viewport. Disabled for reduced motion.
 */
export function useScrollProgress({ mode = 'cross', disabled = false } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (disabled || prefersReducedMotion()) { el.style.setProperty('--p', mode === 'leave' ? '0' : mode === 'page' ? '1' : '0.5'); return undefined; }
    let visible = true;
    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) update(); }, { rootMargin: '25% 0px' })
      : null;
    io?.observe(el);
    function update() {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let p;
      if (mode === 'page') p = -r.top / Math.max(1, r.height - vh);
      else if (mode === 'leave') p = -r.top / Math.max(1, r.height);
      else p = (vh - r.top) / (vh + r.height);
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    }
    update();
    const unsub = subscribe(update);
    return () => { unsub(); io?.disconnect(); };
  }, [mode, disabled]);
  return ref;
}

/** Reactive CSS media query (used to give phones their own layouts without touching desktop). */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);
  return matches;
}
