import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { t } = useLanguage();

  return (
    <section id="faq" className="border-t border-[#ededed]/8 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-8 space-y-2">
          <h2 className="text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl">
            {t.landing.faqTitle}
          </h2>
          <p className="text-base text-[#a1a1a6]">{t.landing.faqSubhead}</p>
        </div>

        <div className="studio-card rounded-2xl divide-y divide-[#ededed]/8 overflow-hidden">
          {t.landing.faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#232325]/60 transition-colors duration-150 ease-unslop"
                >
                  <span className="text-sm sm:text-base font-medium text-[#ededed]">{item.q}</span>
                  <ChevronDown
                    strokeWidth={1.5}
                    className={`h-4 w-4 shrink-0 text-[#85858b] transition-transform duration-150 ease-unslop ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div className="accordion-grid" data-open={isOpen ? 'true' : 'false'}>
                  <div className="accordion-inner">
                    <div className="px-5 pb-5 text-sm leading-relaxed text-[#a1a1a6]">{item.a}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
