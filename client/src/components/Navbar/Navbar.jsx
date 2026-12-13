import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ClipboardList, Menu, Milk, User, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

const TOP_NAV_LINKS = [
  { to: '/milk-products', label: 'Milk Products', icon: Milk },
  { to: '/orders', label: 'My Orders', icon: ClipboardList },
  { to: '/diary-details', label: 'My Diary Details', icon: BookOpen },
  { to: '/account', label: 'My Account', icon: User },
];

export default function Navbar({ isSidebarOpen, onToggleSidebar }) {
  const { cart } = useCart();

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__left">
          <button
            type="button"
            className="navbar__menu-btn"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isSidebarOpen}
          >
            {isSidebarOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
          </button>

          <Link to="/" className="navbar__brand" aria-label="CowMart Home">
            <span className="navbar__logo-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="32" height="32" rx="9" fill="#1B4332" />
                <path
                  d="M8.5 16.5L16 9.5L23.5 16.5V22.5C23.5 23.0523 23.0523 23.5 22.5 23.5H9.5C8.94772 23.5 8.5 23.0523 8.5 22.5V16.5Z"
                  stroke="#E8F0EA"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 14C16 14 13.5 16.8 13.5 18.6C13.5 19.9807 14.6193 21.1 16 21.1C17.3807 21.1 18.5 19.9807 18.5 18.6C18.5 16.8 16 14 16 14Z"
                  fill="#95D5B2"
                />
              </svg>
            </span>
            <span className="navbar__brand-text">
              <span className="navbar__brand-name">CowMart</span>
            </span>
          </Link>
        </div>

        <nav className="navbar__nav" aria-label="Account and order navigation">
          {TOP_NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `navbar__link ${to === '/account' ? 'navbar__link--account' : ''} ${
                  isActive ? 'navbar__link--active' : ''
                }`
              }
              aria-label={label}
            >
              <Icon size={18} strokeWidth={1.9} className="navbar__link-icon" />
              <span className="navbar__link-label">{label}</span>
              {to === '/orders' && cart.totalItems > 0 && (
                <span className="navbar__badge" aria-label={`${cart.totalItems} pending items`}>
                  {cart.totalItems}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
