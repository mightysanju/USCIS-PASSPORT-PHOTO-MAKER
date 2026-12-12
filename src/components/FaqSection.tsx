import React, { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const FaqSection: React.FC = () => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [allExpanded, setAllExpanded] = useState(false);

  const syncExpandedState = () => {
    const items = containerRef.current?.querySelectorAll('details.faq-item');
    if (!items || items.length === 0) return;
    setAllExpanded(Array.from(items).every((el) => (el as HTMLDetailsElement).open));
  };

  const handleToggleAll = () => {
    const items = containerRef.current?.querySelectorAll('details.faq-item');
    if (!items || items.length === 0) return;
    const nextOpen = !allExpanded;
    items.forEach((el) => {
      (el as HTMLDetailsElement).open = nextOpen;
    });
    setAllExpanded(nextOpen);
  };

  return (
    <section id="faq" aria-labelledby="faq-heading" className="border-t border-[#ededed]/8 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h2 id="faq-heading" className="text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl">
              {t.landing.faqTitle}
            </h2>
            <p className="text-base text-[#a1a1a6]">{t.landing.faqSubhead}</p>
          </div>

          <button
            type="button"
            aria-expanded={allExpanded}
            onClick={handleToggleAll}
            className="inline-flex h-9 shrink-0 items-center self-start rounded-lg border border-[#ededed]/10 bg-[#19191b] px-3.5 text-xs font-medium text-[#ededed] hover:bg-[#232325] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
          >
            {allExpanded ? t.landing.faqCollapseAll : t.landing.faqExpandAll}
          </button>
        </div>

        <div
          ref={containerRef}
          className="studio-card rounded-2xl divide-y divide-[#ededed]/8 overflow-hidden"
        >
          {t.landing.faqs.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              onToggle={syncExpandedState}
              className="faq-item group"
            >
              <summary className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#232325]/60 transition-colors duration-150 ease-unslop">
                <span className="text-sm sm:text-base font-medium text-[#ededed]">{item.q}</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="h-4 w-4 shrink-0 text-[#85858b] transition-transform duration-200 ease-unslop group-open:rotate-180"
                />
              </summary>
              <div className="px-5 pb-5 text-sm leading-relaxed text-[#a1a1a6]">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
