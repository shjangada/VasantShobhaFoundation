import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../hooks/useDialog';
import { CloseIcon } from './Motifs';

/** Accessible modal: focus trap, Esc, backdrop click, exit transition, focus return. */
export default function Dialog({ titleId, onClose, wide = false, children, label = 'Close' }) {
  const { dialogRef, closing, requestClose } = useDialog(onClose);

  // Phones: drag the sheet down (from its top) to dismiss it, like a native bottom sheet.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el || !window.matchMedia('(max-width: 640px)').matches) return undefined;
    let startY = 0; let dy = 0; let active = false; let t0 = 0;
    const onStart = (e) => { if (el.scrollTop > 0) return; startY = e.touches[0].clientY; dy = 0; active = true; t0 = Date.now(); el.style.transition = 'none'; };
    const onMove = (e) => {
      if (!active) return;
      dy = e.touches[0].clientY - startY;
      if (dy <= 0 || el.scrollTop > 0) { dy = 0; el.style.transform = ''; return; }
      el.style.transform = `translateY(${dy}px)`;
      if (e.cancelable) e.preventDefault();
    };
    const onEnd = () => {
      if (!active) return;
      active = false;
      const velocity = dy / Math.max(1, Date.now() - t0);
      el.style.transition = 'transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)';
      if (dy > 120 || velocity > 0.7) { el.style.transform = 'translateY(100%)'; requestClose(); } else { el.style.transform = ''; }
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('touchend', onEnd);
    el.addEventListener('touchcancel', onEnd);
    return () => { el.removeEventListener('touchstart', onStart); el.removeEventListener('touchmove', onMove); el.removeEventListener('touchend', onEnd); el.removeEventListener('touchcancel', onEnd); };
  }, [dialogRef, requestClose]);

  return createPortal(
    <div className={`dialog-backdrop ${closing ? 'is-closing' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose(); }}>
      <div ref={dialogRef} className={`dialog ${wide ? 'dialog--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <button type="button" className="dialog__close" onClick={requestClose} aria-label={label}><CloseIcon /></button>
        {typeof children === 'function' ? children({ requestClose }) : children}
      </div>
    </div>,
    document.body,
  );
}
