import React from 'react';
import { Link } from 'react-router-dom';
import { Seal } from './Motifs';
import { SITE } from '../hooks/page';
import { useI18n } from '../i18n';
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
        <Seal className="footer__seal" />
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
            <li><a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer__legal">
        <span>© {new Date().getFullYear()} <Link className="link" to="/">Vasant Shobha Foundation</Link>. {t('footer.rights')}</span>
      </div>
    </footer>
  );
}
