import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import TrustBar from "./components/TrustBar";
import HowItWorksSection from "./components/HowItWorksSection";
import TreatmentPanel from "./components/TreatmentPanel";
import DoctorsSection from "./components/DoctorsSection";
import HolidayOfferSection from "./components/HolidayOfferSection";
import ReviewsSection from "./components/ReviewsSection";
import PricingSection from "./components/PricingSection";
import FaqSection from "./components/FaqSection";
import Footer from "./components/Footer";
import ScrollRevealObserver from "./components/ScrollRevealObserver";

export default function Home() {
  return (
    <>
      <ScrollRevealObserver />
      <Navbar />
      <main>
        <HeroSection />
        <TrustBar />
        <TreatmentPanel />
        <HowItWorksSection />
        <DoctorsSection />
        <HolidayOfferSection />
        <ReviewsSection />
        <PricingSection />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
