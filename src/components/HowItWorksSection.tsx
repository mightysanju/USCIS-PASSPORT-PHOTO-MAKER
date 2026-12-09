import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import { useLanguage } from '../i18n/LanguageContext';

interface HowItWorksSectionProps {
  onOpenStudio: (query?: string) => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ onOpenStudio }) => {
  const { t } = useLanguage();
  const { ref, inView } = useInView();

  return (
    <section id="how-it-works" className="border-t border-[#ededed]/8 py-16 sm:py-20">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-4 sm:px-6 space-y-12 ${
          inView ? 'animate-fade-up' : 'opacity-0'
        }`}
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl">
            {t.landing.howTitle}
          </h2>
          <p className="text-base text-[#a1a1a6]">{t.landing.howSubhead}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.landing.steps.map((item) => (
            <article key={item.step} className="studio-card graphite-card-hover rounded-2xl p-6">
              <div className="font-mono text-xs font-medium tabular-nums text-[#85858b]">
                {item.step}
              </div>
              <h3 className="mt-3 text-lg font-medium text-[#ededed]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a1a1a6]">{item.desc}</p>
            </article>
          ))}
        </div>

        <div className="studio-raised rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg font-medium text-[#ededed]">{t.landing.modeCalloutTitle}</h3>
            <p className="text-sm text-[#a1a1a6]">{t.landing.modeCalloutDesc}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenStudio()}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#ededed] px-5 text-sm font-medium text-[#0f0f10] hover:bg-white transition-colors duration-150 ease-unslop"
            >
              <span>{t.landing.modeCalloutPrimary}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('preset=profile-linkedin')}
              className="inline-flex h-11 items-center rounded-lg border border-[#ededed]/10 bg-[#19191b] px-5 text-sm font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
            >
              {t.landing.modeCalloutSecondary}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
