import React, { useState } from 'react';
import Dialog from './Dialog';
import { Arrow } from './Motifs';
import '../styles/dialogs.css';

/**
 * Registration dialog. Shows what you're signing up for, then the foundation's existing Jotform
 * with the class / event pre-filled. The form is the one place submissions go.
 */
export default function RegisterDialog({ kind, title, facts, formSrc, onClose }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Dialog titleId="reg-title" onClose={onClose} wide label="Close registration">
      <div className="reg">
        <aside className="reg__summary">
          <p className="eyebrow">{kind === 'class' ? 'Class sign-up' : 'Event sign-up'}</p>
          <h2 id="reg-title" className="reg__title">{title}</h2>
          <dl className="reg__facts">
            {facts.filter((f) => f.value).map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
          <ol className="reg__steps">
            <li>Complete the short form.</li>
            <li>Submit it — your details go straight to the foundation.</li>
          </ol>
          <p className="hint">We only ask for what we need to register you. If the form doesn’t load, <a className="link" href={formSrc} target="_blank" rel="noopener noreferrer">open it in a new tab</a>.</p>
        </aside>
        <div className="reg__form">
          {!loaded && <div className="reg__loading" role="status"><span className="spinner" aria-hidden="true" />Loading the sign-up form…</div>}
          <iframe src={formSrc} title={`${title} — sign-up form`} onLoad={() => setLoaded(true)} className={loaded ? 'is-ready' : ''} allow="" />
        </div>
      </div>
    </Dialog>
  );
}

export { Arrow };
