import React, { useEffect } from 'react';
import { FaqSection } from '../components/FaqSection';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { Navbar } from '../components/Navbar';
import { RequirementsSection } from '../components/RequirementsSection';

interface LandingPageProps {
  onNavigateStudio: (query?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateStudio }) => {
  useEffect(() => {
    document.title = 'ClearPass Studio — USCIS & US Passport Photo Maker (2×2 in, ≤240 KB)';
  }, []);

  return (
    <div className="theme-warm min-h-screen overflow-x-hidden">
      <Navbar onNavigateStudio={onNavigateStudio} />
      <main>
        <HeroSection onOpenStudio={onNavigateStudio} />
        <RequirementsSection />
        <HowItWorksSection onOpenStudio={onNavigateStudio} />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
};
