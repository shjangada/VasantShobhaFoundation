import React, { useId } from 'react';
import NavMark from '../assets/nav-mark.png';

/**
 * Seal: the logo's circular "LEARN · GROW · ENRICH" ring around the namaste mark.
 * Rotation is scroll-linked through the CSS variable --p set by useScrollProgress on an ancestor.
 */
export function Seal({ className = '', label = 'Learn, grow, enrich' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`seal ${className}`} viewBox="0 0 200 200" role="img" aria-label={label}>
      <defs><path id={`ring-${id}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
      <circle cx="100" cy="100" r="98" className="seal__disc" />
      <circle cx="100" cy="100" r="62" className="seal__inner" />
      <g className="seal__ring">
        <text className="seal__text">
          <textPath href={`#ring-${id}`} startOffset="0">LEARN · GROW · ENRICH · VASANT SHOBHA ·</textPath>
        </text>
      </g>
      <image href={NavMark} x="70" y="66" width="60" height="60" className="seal__hands" />
    </svg>
  );
}

/**
 * ArchPath: a dotted arch (after the dotted halo of the tree-of-learning emblem) that draws itself
 * as --p goes 0 → 1. With reduced motion --p is set mid-way by the hook; `static` forces fully drawn.
 */
export function ArchPath({ className = '', static: isStatic = false }) {
  const id = useId().replace(/:/g, '');
  const d = 'M10 330 V150 A150 150 0 0 1 310 150 V330';
  return (
    <svg className={`arch-path ${isStatic ? 'is-static' : ''} ${className}`} viewBox="0 0 320 340" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <mask id={`m-${id}`}>
          <path d={d} className="arch-path__reveal" pathLength="1" stroke="#fff" strokeWidth="14" />
        </mask>
      </defs>
      <path d={d} className="arch-path__dots" mask={`url(#m-${id})`} />
    </svg>
  );
}

export const Arrow = () => (
  <svg className="arrow" width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
    <path d="M1 6h15M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/**
 * Vine: a stem that grows up the left margin as the visitor reads, putting out leaves along the way
 * and opening a lotus (from the emblem) as the page ends. Driven by --p on its container (0 → 1).
 * Purely decorative; with reduced motion it is shown fully grown.
 */
const LEAVES = [
  { y: 700, t: 0.08, side: -1 }, { y: 610, t: 0.2, side: 1 }, { y: 520, t: 0.32, side: -1 },
  { y: 430, t: 0.44, side: 1 }, { y: 340, t: 0.56, side: -1 }, { y: 250, t: 0.68, side: 1 },
  { y: 170, t: 0.78, side: -1 }, { y: 110, t: 0.86, side: 1 },
];
export function Vine() {
  const id = useId().replace(/:/g, '');
  const d = 'M20 790 C 8 740, 32 700, 20 650 S 8 560, 20 510 S 32 420, 20 370 S 8 280, 20 230 S 32 150, 20 110 L20 88';
  return (
    <div className="vine" aria-hidden="true">
      <div className="vine__sticky">
        <svg viewBox="0 0 40 800" preserveAspectRatio="xMidYMax meet" fill="none" focusable="false">
          <defs>
            <mask id={`vm-${id}`}><path d={d} pathLength="1" className="vine__reveal" stroke="#fff" strokeWidth="10" /></mask>
          </defs>
          <path d={d} className="vine__stem" mask={`url(#vm-${id})`} />
          {LEAVES.map((l) => (
            <g key={l.y} className="vine__leafpos" data-side={l.side} transform={`translate(20 ${l.y}) scale(${l.side * 1.15} 1.15)`}>
              <g className="vine__leaf" style={{ '--t': l.t }}>
                <path d="M0 0 C 10 -14, 24 -14, 30 -4 C 22 8, 8 10, 0 0Z" />
                <path d="M2 0 L24 -4" className="vine__vein" />
              </g>
            </g>
          ))}
          <g className="vine__lotus" transform="translate(20 78) scale(0.9)">
            <path className="petal petal--l" d="M0 0 C -16 -8, -20 -26, -8 -38 C -4 -24, -2 -12, 0 0Z" />
            <path className="petal petal--r" d="M0 0 C 16 -8, 20 -26, 8 -38 C 4 -24, 2 -12, 0 0Z" />
            <path className="petal petal--c" d="M0 0 C -9 -14, -6 -34, 0 -46 C 6 -34, 9 -14, 0 0Z" />
          </g>
        </svg>
      </div>
    </div>
  );
}
