import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import TrustBar from "./components/TrustBar";
import HowItWorksSection from "./components/HowItWorksSection";
import WillpowerSection from "./components/WillpowerSection";
import TreatmentPanel from "./components/TreatmentPanel";
import DoctorsSection from "./components/DoctorsSection";
import HolidayOfferSection from "./components/HolidayOfferSection";
import ReviewsSection from "./components/ReviewsSection";
import BmiSection from "./components/BmiSection";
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
        <WillpowerSection />
        <TreatmentPanel />
        <HowItWorksSection />
        <DoctorsSection />
        <HolidayOfferSection />
        <ReviewsSection />
        <BmiSection />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
