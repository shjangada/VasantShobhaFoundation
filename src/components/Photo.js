import React from 'react';
import { resolvePhoto } from '../data/photos';
import { useScrollProgress } from '../hooks/motion';

/**
 * Responsive photograph. Uses optimized WebP renditions when available (with intrinsic
 * width/height to prevent layout shift) and falls back to the original URL otherwise.
 */
export default function Photo({ src, alt, sizes = '100vw', className = '', eager = false, ratio, fit = 'cover', position, style, imgStyle, zoom = false, parallax = false, children }) {
  const p = resolvePhoto(src);
  // Scroll-linked drift of the image inside its frame (sets --p on the frame; no-op unless `parallax`).
  const frameRef = useScrollProgress({ mode: 'cross', disabled: !parallax });
  const wrapStyle = { ...style, '--photo-bg': p.color };
  if (ratio) wrapStyle.aspectRatio = ratio;
  return (
    <div ref={parallax ? frameRef : undefined} className={`photo ${zoom ? 'photo--zoom' : ''} ${parallax ? 'photo--parallax' : ''} ${className}`} style={wrapStyle}>
      <img
        src={p.src}
        srcSet={p.srcSet}
        sizes={p.srcSet ? sizes : undefined}
        width={p.width}
        height={p.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchpriority={eager ? 'high' : undefined}
        decoding="async"
        style={{ objectFit: fit, objectPosition: position, ...imgStyle }}
      />
      {children}
    </div>
  );
}
