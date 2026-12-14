import { Link } from 'react-router-dom';
import { ArrowRight, Stethoscope } from 'lucide-react';
import docCowImage from '../../assets/doc-cow.webp';
import '../../styles/featureCard.css';

export default function HealthcareSection() {
  return (
    <section className="feature-section" aria-labelledby="healthcare-heading">
      <div className="feature-card">
        <div className="feature-card__media">
          <img
            src={docCowImage}
            alt="Veterinary doctors caring for cattle and buffalo in a rural village clinic"
            className="feature-card__image"
          />
        </div>

        <div className="feature-card__body">
          <span className="feature-card__badge">
            <Stethoscope size={16} strokeWidth={2} />
            <span>Veterinary Healthcare</span>
          </span>

          <h2 id="healthcare-heading" className="feature-card__title">
            Better Healthcare for Your Livestock
          </h2>

          <p className="feature-card__description">
            Care for your animals with access to essential veterinary medicines and healthcare products.
          </p>

          <Link to="/medicines" className="feature-card__link">
            <span>View Medicines</span>
            <ArrowRight size={17} strokeWidth={2.1} />
          </Link>
        </div>
      </div>
    </section>
  );
}
