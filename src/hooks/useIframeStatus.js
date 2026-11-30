import { useEffect, useState } from 'react';

/**
 * Tracks a third-party iframe. Browsers fire `load` even for their own error page, so we also probe the URL:
 * if the request cannot be made at all (offline, blocked, service down) or the iframe is slow, `failed` is true
 * and the caller shows a clear fallback instead of a blank or broken frame.
 */
export function useIframeStatus(url, ms = 12000) {
  const [loaded, setLoaded] = useState(false);
  const [unreachable, setUnreachable] = useState(false);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => alive && setSlow(true), ms);
    if (url && typeof fetch === 'function') {
      fetch(url, { mode: 'no-cors', cache: 'no-store' }).catch(() => alive && setUnreachable(true));
    }
    return () => { alive = false; clearTimeout(t); };
  }, [url, ms]);
  return { loaded, slow: unreachable || (slow && !loaded), onLoad: () => setLoaded(true), unreachable };
}
