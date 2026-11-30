import { useCallback, useEffect, useRef, useState } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal behaviour: focus moves in, is trapped, Escape closes, scroll is locked,
 * focus returns to the opener, and closing plays an exit animation before unmounting.
 */
export function useDialog(onClose) {
  const dialogRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const opener = useRef(typeof document !== 'undefined' ? document.activeElement : null);

  const requestClose = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
  }, [onClose]);

  useEffect(() => {
    const node = dialogRef.current;
    document.body.classList.add('is-locked');
    const openerEl = opener.current;
    const first = node?.querySelector('[data-autofocus]') || node?.querySelector(FOCUSABLE);
    (first || node)?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); requestClose(); return; }
      if (e.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) { e.preventDefault(); return; }
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === node)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
      if (openerEl && document.contains(openerEl)) openerEl.focus({ preventScroll: true });
    };
  }, [requestClose]);

  return { dialogRef, closing, requestClose };
}
