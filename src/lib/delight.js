/**
 * Tiny touch-only delight: a burst of lotus petals in the site's own colours.
 * Skipped for reduced motion and for mouse users (so the desktop experience is unchanged).
 */
const COLORS = ['#e2a23b', '#d97a22', '#b24459', '#a9bb9b'];

export function burstPetals(x, y) {
  if (typeof window === 'undefined') return;
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:950;overflow:hidden';
  document.body.appendChild(layer);
  const count = 16;
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement('span');
    const size = 10 + Math.random() * 12;
    petal.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size * 1.7}px;margin:${-size}px 0 0 ${-size / 2}px;background:${COLORS[i % COLORS.length]};border-radius:50% 50% 50% 50% / 70% 70% 30% 30%;opacity:0.95;will-change:transform,opacity`;
    layer.appendChild(petal);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 70 + Math.random() * 110;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;
    const rot = (Math.random() - 0.5) * 540;
    petal.animate(
      [
        { transform: `translate(0,0) rotate(${(angle * 180) / Math.PI + 90}deg) scale(0.4)`, opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx * 1.15}px,${dy + 90}px) rotate(${rot * 1.3}deg) scale(0.9)`, opacity: 0 },
      ],
      { duration: 1300 + Math.random() * 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
    );
  }
  window.setTimeout(() => layer.remove(), 1900);
}
