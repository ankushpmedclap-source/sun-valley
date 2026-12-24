import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import TrustBar from "../components/TrustBar";
import HowItWorksSection from "../components/HowItWorksSection";
import WillpowerSection from "../components/WillpowerSection";
import TreatmentPanel from "../components/TreatmentPanel";
import DoctorsSection from "../components/DoctorsSection";
import HolidayOfferSection from "../components/HolidayOfferSection";
import ReviewsSection from "../components/ReviewsSection";
import BenefitsSection from "../components/BenefitsSection";
import BmiSection from "../components/BmiSection";
import FaqSection from "../components/FaqSection";
import BlogSection from "../components/BlogSection";
import ClosingCta from "../components/ClosingCta";
import Footer from "../components/Footer";
import ScrollRevealObserver from "../components/ScrollRevealObserver";
import OnboardPopup from "../components/OnboardPopup";

export default function Home() {
  return (
    <>
      <ScrollRevealObserver />
      <Navbar />
      <main>
        <HeroSection />
        <TrustBar />
        <WillpowerSection />
        <HowItWorksSection />
        <TreatmentPanel />
        <BmiSection />
        <DoctorsSection />
        <BenefitsSection />
        <ReviewsSection />
        <HolidayOfferSection />
        <FaqSection />
        <BlogSection />
        <ClosingCta />
      </main>
      <Footer />
      <OnboardPopup />
    </>
  );
}
