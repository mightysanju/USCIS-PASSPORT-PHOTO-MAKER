import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#1f1b16]/10 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7b7266]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-[#1f1b16]">
            <BrandMark className="h-4 w-4 text-[#1f1b16]" />
            <span>{t.common.brand}</span>
          </div>
          <p>
            {t.landing.footerDescPrefix}{' '}
            <a
              href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1e40af] underline hover:text-[#1d4ed8]"
            >
              travel.state.gov
            </a>
            . {t.landing.footerDescSuffix}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p>{t.landing.footerRight}</p>
        </div>
      </div>
    </footer>
  );
};
