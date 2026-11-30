import React from 'react';
import { Link } from 'react-router-dom';
import { Seal } from './Motifs';
import { SITE } from '../hooks/page';
import '../styles/chrome.css';

export default function Footer() {
  return (
    <footer className="footer on-dark">
      <div className="wrap footer__top">
        <div className="footer__invite">
          <p className="eyebrow">Learn · Grow · Enrich</p>
          <p className="footer__big">There is room for you in this community.</p>
          <p className="deva footer__deva" lang="mr">वसंत शोभा फाउंडेशन</p>
        </div>
        <Seal className="footer__seal" />
      </div>
      <div className="wrap footer__cols">
        <nav aria-label="Footer">
          <h2 className="footer__h">Explore</h2>
          <ul>
            <li><Link className="link" to="/classes">Classes</Link></li>
            <li><Link className="link" to="/events">Events</Link></li>
            <li><Link className="link" to="/team">People</Link></li>
            <li><Link className="link" to="/involved">Find a location</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="footer__h">Write to us</h2>
          <ul>
            <li><a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><Link className="link" to="/involved#contact">Send a message</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer__h">Where we gather</h2>
          <p className="footer__where">Mul · Chandrapur · Nagpur, Maharashtra, India<br />and Edison, New Jersey, USA</p>
        </div>
      </div>
      <div className="wrap footer__legal">
        <span>© {new Date().getFullYear()} <Link className="link" to="/">Vasant Shobha Foundation</Link>. All rights reserved.</span>
      </div>
    </footer>
  );
}
