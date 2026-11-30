import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import NavMark from '../assets/nav-mark.png';
import { useDialog } from '../hooks/useDialog';
import '../styles/chrome.css';

const LINKS = [
  { to: '/classes', label: 'Classes' },
  { to: '/events', label: 'Events' },
  { to: '/team', label: 'People' },
  { to: '/involved', label: 'Get Involved', end: true },
  { to: '/involved#contact', label: 'Contact', hash: true },
];

function MobileMenu({ onClose, pathname, hash }) {
  const { dialogRef, closing, requestClose } = useDialog(onClose);
  return (
    <div ref={dialogRef} className={`menu ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label="Site menu" tabIndex={-1}>
      <div className="menu__bar">
        <span className="menu__kicker">Menu</span>
        <button type="button" className="nav-toggle is-open" onClick={requestClose} aria-label="Close menu"><span /><span /></button>
      </div>
      <ul className="menu__list">
        {[{ to: '/', label: 'Home' }, ...LINKS].map((l, i) => (
          <li key={l.to} style={{ '--i': i }}>
            <Link to={l.to} onClick={requestClose} className={isActive(l, pathname, hash) ? 'is-active' : undefined} aria-current={isActive(l, pathname, hash) ? 'page' : undefined}>{l.label}</Link>
          </li>
        ))}
      </ul>
      <p className="menu__foot deva" lang="mr">वसंत शोभा फाउंडेशन</p>
    </div>
  );
}

function isActive(l, pathname, hash) {
  if (l.to === '/') return pathname === '/';
  if (l.hash) return pathname === '/involved' && hash === '#contact';
  if (l.to === '/involved') return pathname === '/involved' && hash !== '#contact';
  return pathname.startsWith(l.to);
}

export default function NavBar() {
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => { setMenu(false); }, [pathname, hash]);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 12);
        if (Math.abs(y - last) > 8) { setHidden(y > last && y > 480); last = y; }
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !menu ? 'is-hidden' : ''}`} onFocus={() => setHidden(false)}>
      <div className="nav__inner">
        <Link to="/" className="brand">
          <span className="brand__mark"><img src={NavMark} alt="" width="40" height="40" /></span>
          <span className="brand__word"><span className="brand__name">Vasant Shobha</span> <span className="brand__sub">Foundation</span></span>
        </Link>
        <nav aria-label="Primary" className="nav__links">
          <ul>
            {LINKS.map((l) => {
              const active = isActive(l, pathname, hash);
              return (
                <li key={l.to}>
                  {l.hash
                    ? <Link to={l.to} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>{l.label}</Link>
                    : <NavLink to={l.to} end={l.end} className={active ? 'is-active' : undefined}>{l.label}</NavLink>}
                </li>
              );
            })}
          </ul>
        </nav>
        <button type="button" className="nav-toggle" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)} aria-label="Open menu"><span /><span /></button>
      </div>
      {menu && <MobileMenu onClose={() => setMenu(false)} pathname={pathname} hash={hash} />}
    </header>
  );
}
