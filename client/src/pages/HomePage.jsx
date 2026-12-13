import HeroSection from '../components/HeroSection/HeroSection';
import HealthcareSection from '../components/HealthcareSection/HealthcareSection';
import FarmingSection from '../components/FarmingSection/FarmingSection';

export default function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <HealthcareSection />
      <FarmingSection />
    </div>
  );
}
