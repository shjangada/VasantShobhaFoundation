import React from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../hooks/useDialog';
import { CloseIcon } from './Motifs';

/** Accessible modal: focus trap, Esc, backdrop click, exit transition, focus return. */
export default function Dialog({ titleId, onClose, wide = false, children, label = 'Close' }) {
  const { dialogRef, closing, requestClose } = useDialog(onClose);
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
