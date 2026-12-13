import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './PlaceholderPage.css';

export default function PlaceholderPage({ title, description, icon: Icon }) {
  return (
    <section className="placeholder-page" aria-labelledby="placeholder-heading">
      <div className="placeholder-card">
        {Icon && (
          <div className="placeholder-card__icon" aria-hidden="true">
            <Icon size={28} strokeWidth={1.9} />
          </div>
        )}

        <span className="placeholder-card__status">Coming Soon</span>
        <h1 id="placeholder-heading" className="placeholder-card__title">
          {title}
        </h1>
        <p className="placeholder-card__description">{description}</p>

        <Link to="/" className="placeholder-card__back-btn">
          <ArrowLeft size={17} strokeWidth={2} />
          <span>Back to Home</span>
        </Link>
      </div>
    </section>
  );
}
