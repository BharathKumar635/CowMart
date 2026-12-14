import { Link } from 'react-router-dom';
import { ArrowRight, Sprout } from 'lucide-react';
import farmCowImage from '../../assets/farm-cow.webp';
import '../../styles/featureCard.css';

export default function FarmingSection() {
  return (
    <section className="feature-section" aria-labelledby="farming-heading">
      <div className="feature-card feature-card--reversed">
        <div className="feature-card__body">
          <span className="feature-card__badge">
            <Sprout size={16} strokeWidth={2} />
            <span>Dairy Farming</span>
          </span>

          <h2 id="farming-heading" className="feature-card__title">
            Supporting Farmers, Every Day
          </h2>

          <p className="feature-card__description">
            Making essential dairy and livestock products more accessible to rural farming communities.
          </p>

          <Link to="/products" className="feature-card__link feature-card__link--secondary">
            <span>Browse Products</span>
            <ArrowRight size={17} strokeWidth={2.1} />
          </Link>
        </div>

        <div className="feature-card__media">
          <img
            src={farmCowImage}
            alt="Rural farmers feeding cows and buffalo at a clean village dairy farm"
            className="feature-card__image"
          />
        </div>
      </div>
    </section>
  );
}
