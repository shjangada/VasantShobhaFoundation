import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '../components/Motifs';
import { usePageMeta } from '../hooks/page';
import '../styles/team.css';

export default function NotFound() {
  usePageMeta({ title: 'Page not found', path: '/404', description: 'This page could not be found.' });
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return (
    <main id="main" className="notfound wrap">
      <p className="eyebrow">Page not found</p>
      <h1 className="page-title">This page has not grown yet.</h1>
      <p className="lead">The address may be out of date. Try one of these instead.</p>
      <div className="notfound__links">
        <Link className="btn" to="/">Home <Arrow /></Link>
        <Link className="btn btn--ghost" to="/classes">Classes</Link>
        <Link className="btn btn--ghost" to="/events">Events</Link>
        <Link className="btn btn--ghost" to="/involved#contact">Contact</Link>
      </div>
    </main>
  );
}
