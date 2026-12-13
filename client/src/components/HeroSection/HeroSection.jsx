import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import villagesImage from '../../assets/villages.webp';
import './HeroSection.css';

export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <img
        src={villagesImage}
        alt="Rural farming village surrounded by greenery and waterways"
        className="hero__image"
      />
      <div className="hero__overlay" aria-hidden="true" />

      <div className="hero__content">
        <span className="hero__eyebrow">Rural Dairy &amp; Livestock Platform</span>
        <h1 id="hero-heading" className="hero__title">
          Everything Your Livestock Needs,
          <br />
          All in One Place.
        </h1>
        <p className="hero__description">
          Your trusted destination for livestock medicines, dairy essentials and better farming.
        </p>
        <div className="hero__actions">
          <Link to="/products" className="hero__cta">
            <span>Explore Products</span>
            <ArrowRight size={18} strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </section>
  );
}
