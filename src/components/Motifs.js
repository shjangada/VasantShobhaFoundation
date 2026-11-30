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
