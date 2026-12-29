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
import OnboardPopup from "../components/OnboardPopup";
import SmoothMotion from "../components/SmoothMotion";
import BackToTop from "../components/BackToTop";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <TrustBar />
        <HowItWorksSection />
        <WillpowerSection />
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
      <BackToTop />
      <SmoothMotion />
    </>
  );
}
