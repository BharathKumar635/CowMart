import { Link } from 'react-router-dom';
import { ArrowRight, Sprout } from 'lucide-react';
import farmCowImage from '../../assets/farm-cow.webp';
import './FarmingSection.css';

export default function FarmingSection() {
  return (
    <section className="farming-section" aria-labelledby="farming-heading">
      <div className="farming-card">
        <div className="farming-card__body">
          <span className="farming-card__badge">
            <Sprout size={16} strokeWidth={2} />
            <span>Dairy Farming</span>
          </span>

          <h2 id="farming-heading" className="farming-card__title">
            Supporting Farmers, Every Day
          </h2>

          <p className="farming-card__description">
            Making essential dairy and livestock products more accessible to rural farming communities.
          </p>

          <Link to="/products" className="farming-card__link">
            <span>Browse Products</span>
            <ArrowRight size={17} strokeWidth={2.1} />
          </Link>
        </div>

        <div className="farming-card__media">
          <img
            src={farmCowImage}
            alt="Rural farmers feeding cows and buffalo at a clean village dairy farm"
            className="farming-card__image"
          />
        </div>
      </div>
    </section>
  );
}
