import React from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import { useLanguage } from '../i18n/LanguageContext';

export const RequirementsSection: React.FC = () => {
  const { t } = useLanguage();
  const { ref, inView } = useInView();

  return (
    <section id="requirements" className="border-t border-[#ededed]/8 py-16 sm:py-20">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-4 sm:px-6 space-y-8 ${
          inView ? 'animate-fade-up' : 'opacity-0'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl">
              {t.landing.reqTitle}
            </h2>
            <p className="max-w-2xl text-base text-[#a1a1a6]">{t.landing.reqSubhead}</p>
          </div>

          <a
            href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#ededed]/10 bg-[#232325] px-4 text-sm font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
          >
            <span>{t.landing.reqSourceLink}</span>
            <ExternalLink className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
          </a>
        </div>

        {/* Spec Grid */}
        <div className="studio-card rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ededed]/8">
            {t.landing.specs.map((spec, idx) => (
              <div
                key={spec.label}
                className={`p-5 ${idx >= 4 ? 'sm:border-t sm:border-[#ededed]/8' : ''}`}
              >
                <div className="text-xs text-[#85858b]">{spec.label}</div>
                <div className="mt-1.5 font-mono text-sm font-medium tabular-nums text-[#ededed]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pass vs Reject Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="studio-card graphite-card-hover rounded-2xl p-6">
            <h3 className="text-lg font-medium text-[#ededed]">{t.landing.doTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#a1a1a6]">
              {t.landing.doItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[#4cc38a]">
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="studio-card graphite-card-hover rounded-2xl p-6">
            <h3 className="text-lg font-medium text-[#ededed]">{t.landing.dontTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#a1a1a6]">
              {t.landing.dontItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[#e5484d]">
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
