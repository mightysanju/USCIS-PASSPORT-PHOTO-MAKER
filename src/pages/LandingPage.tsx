import React, { useEffect } from 'react';
import { FaqSection } from '../components/FaqSection';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { Navbar } from '../components/Navbar';
import { RequirementsSection } from '../components/RequirementsSection';
import { UscisFormsSection } from '../components/UscisFormsSection';
import { useLanguage } from '../i18n/LanguageContext';

interface LandingPageProps {
  onNavigateStudio: (query?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateStudio }) => {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t.landing.title;
  }, [t.landing.title]);

  return (
    <div className="theme-studio min-h-screen overflow-x-hidden">
      <Navbar onNavigateStudio={onNavigateStudio} />
      <main id="app-main" tabIndex={-1} className="focus:outline-none">
        <HeroSection onOpenStudio={onNavigateStudio} />
        <UscisFormsSection onOpenFormInStudio={(code) => onNavigateStudio(`form=${code}`)} />
        <RequirementsSection />
        <HowItWorksSection onOpenStudio={onNavigateStudio} />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
};
