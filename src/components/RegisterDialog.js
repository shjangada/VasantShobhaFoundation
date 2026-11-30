import React from 'react';
import { useIframeStatus } from '../hooks/useIframeStatus';
import Dialog from './Dialog';
import { Arrow } from './Motifs';
import '../styles/dialogs.css';

/**
 * Registration dialog. Shows what you're signing up for, then the foundation's existing Jotform
 * with the class / event pre-filled. The form is the one place submissions go.
 */
export default function RegisterDialog({ kind, title, facts, formSrc, onClose }) {
  const { loaded, slow, onLoad } = useIframeStatus(formSrc);
  return (
    <Dialog titleId="reg-title" onClose={onClose} wide label="Close registration">
      <div className="reg">
        <aside className="reg__summary">
          <p className="eyebrow">{kind === 'class' ? 'Sign Up' : 'Sign Up'}</p>
          <h2 id="reg-title" className="reg__title">{title}</h2>
          <dl className="reg__facts">
            {facts.filter((f) => f.value).map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
          <p className="hint">If the form does not load, <a className="link" href={formSrc} target="_blank" rel="noopener noreferrer">open it in a new tab</a>.</p>
        </aside>
        <div className="reg__form">
          {!loaded && !slow && <div className="reg__loading" role="status"><span className="spinner" aria-hidden="true" />Loading…</div>}
          {slow && <div className="reg__loading" role="alert"><p>{slow ? 'We could not load the sign-up form here.' : ''}</p><a className="btn btn--sm" href={formSrc} target="_blank" rel="noopener noreferrer">Open the form in a new tab</a></div>}
          {!slow && <iframe src={formSrc} title={`${title}: sign-up form`} onLoad={onLoad} className={loaded ? 'is-ready' : ''} allow="" />}
        </div>
      </div>
    </Dialog>
  );
}

export { Arrow };
