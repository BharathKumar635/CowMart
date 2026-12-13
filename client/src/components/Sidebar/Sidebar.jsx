import { NavLink } from 'react-router-dom';
import { BookOpen, ClipboardList, Home, Milk, Pill, ShoppingBag, User } from 'lucide-react';
import './Sidebar.css';

const PRIMARY_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/medicines', label: 'Medicines', icon: Pill },
  { to: '/products', label: 'Products', icon: ShoppingBag },
];

const MOBILE_SECONDARY_ITEMS = [
  { to: '/milk-products', label: 'Milk Products', icon: Milk },
  { to: '/orders', label: 'My Orders', icon: ClipboardList },
  { to: '/diary-details', label: 'My Diary Details', icon: BookOpen },
  { to: '/account', label: 'My Account', icon: User },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
        aria-label="Primary sidebar navigation"
      >
        <div className="sidebar__content">
          <div className="sidebar__group">
            <p className="sidebar__section-label">Explore</p>
            <nav className="sidebar__nav">
              {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                  }
                >
                  <span className="sidebar__icon-wrap">
                    <Icon size={19} strokeWidth={1.9} />
                  </span>
                  <span className="sidebar__label">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="sidebar__group sidebar__group--mobile-only">
            <p className="sidebar__section-label">Account</p>
            <nav className="sidebar__nav">
              {MOBILE_SECONDARY_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                  }
                >
                  <span className="sidebar__icon-wrap">
                    <Icon size={19} strokeWidth={1.9} />
                  </span>
                  <span className="sidebar__label">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
}
