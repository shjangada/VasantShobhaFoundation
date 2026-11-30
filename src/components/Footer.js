import React from 'react';
import { Link } from 'react-router-dom';
import { Seal } from './Motifs';
import { SITE } from '../hooks/page';
import { useI18n } from '../i18n';
import { burstPetals } from '../lib/delight';
import '../styles/chrome.css';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer on-dark">
      <div className="wrap footer__top">
        <div className="footer__invite">
          <p className="eyebrow">Learn Grow Enrich</p>
          <p className="footer__big">Vasant Shobha Foundation</p>
          <p className="deva footer__deva" lang="mr">वसंत शोभा फाउंडेशन</p>
        </div>
        <div className="footer__seal-tap" onPointerDown={(e) => burstPetals(e.clientX, e.clientY)}><Seal className="footer__seal" /></div>
      </div>
      <div className="wrap footer__cols">
        <nav aria-label="Footer">
          <h2 className="footer__h">{t('footer.information')}</h2>
          <ul>
            <li><Link className="link" to="/team">Team</Link></li>
            <li><Link className="link" to="/classes">Classes</Link></li>
            <li><Link className="link" to="/events">Events</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="footer__h">{t('footer.getInvolved')}</h2>
          <ul>
            <li><Link className="link" to="/involved">Locations</Link></li>
            <li><Link className="link" to="/involved#contact">Contact</Link></li>
          </ul>
          <ul className="footer__social" aria-label="Email and social media">
            <li>
              <a href={`mailto:${SITE.email}`} className="social" aria-label={`Email ${SITE.email}`} title={SITE.email}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7.5l8.5 6 8.5-6" /></svg>
              </a>
            </li>
            <li>
              <a href={SITE.instagram} className="social" target="_blank" rel="noopener noreferrer" aria-label="Instagram, opens in a new tab" title="Instagram">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" /></svg>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer__legal">
        <span>© {new Date().getFullYear()} <Link className="link" to="/">Vasant Shobha Foundation</Link>. {t('footer.rights')}</span>
      </div>
    </footer>
  );
}
