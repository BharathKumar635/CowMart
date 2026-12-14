import { Link } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../constants/navigation';
import './Footer.css';

const FOOTER_LINKS = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="footer__title">CowMart</span>
          <p className="footer__tagline">
            Trusted veterinary medicines and dairy essentials for rural farming communities.
          </p>
        </div>

        <nav className="footer__links" aria-label="Footer navigation">
          {FOOTER_LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="footer__link">
              {label}
            </Link>
          ))}
        </nav>

        <p className="footer__copy">
          &copy; {new Date().getFullYear()} CowMart. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
