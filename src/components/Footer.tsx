import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#ededed]/8 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#85858b]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
            <BrandMark className="h-4 w-4 text-[#ededed]" />
            <span>{t.common.brand}</span>
          </div>
          <p>
            {t.landing.footerDescPrefix}{' '}
            <a
              href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ededed] underline hover:text-white"
            >
              travel.state.gov
            </a>
            . {t.landing.footerDescSuffix}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2">
          <nav aria-label="Legal and policy links" className="flex flex-wrap items-center gap-4">
            <a href="#/privacy" className="text-[#a1a1a6] hover:text-[#ededed] transition-colors">
              {t.landing.privacyLink}
            </a>
            <a href="#/terms" className="text-[#a1a1a6] hover:text-[#ededed] transition-colors">
              {t.landing.termsLink}
            </a>
            <a href="#/about" className="text-[#a1a1a6] hover:text-[#ededed] transition-colors">
              {t.landing.aboutLink}
            </a>
          </nav>
          <p>{t.landing.footerRight}</p>
        </div>
      </div>
    </footer>
  );
};
