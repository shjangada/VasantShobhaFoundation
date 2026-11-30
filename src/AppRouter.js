import React, { Suspense, lazy, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

const Team = lazy(() => import('./pages/Team'));
const Classes = lazy(() => import('./pages/Classes'));
const Events = lazy(() => import('./pages/Events'));
const GetInvolved = lazy(() => import('./pages/GetInvolved'));

/** Scroll to top on navigation (but not when only an event dialog opens), or to a #hash target. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  // New pages open at the top. This must be instant (the site uses smooth scrolling globally, and a smooth
  // scroll started on a tall page gets clamped to the footer when the next, shorter page replaces it).
  useLayoutEffect(() => {
    if (!hash && !pathname.startsWith('/events/')) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

const Fallback = () => <div className="route-fallback" role="status" aria-live="polite"><span className="visually-hidden">Loading page…</span></div>;

export default function AppRouter() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollManager />
      <NavBar />
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/team" element={<Team />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<Events />} />
          <Route path="/involved" element={<GetInvolved />} />
          <Route path="/contact" element={<Navigate to="/involved#contact" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}
