import React from 'react';
import { ArrowRight, Printer } from 'lucide-react';
import { USCIS_FORMS, UscisFormCode } from '../config/uscisForms';
import { useInView } from '../hooks/useInView';
import { useLanguage } from '../i18n/LanguageContext';

interface UscisFormsSectionProps {
  onOpenFormInStudio: (code: UscisFormCode) => void;
}

export const UscisFormsSection: React.FC<UscisFormsSectionProps> = ({
  onOpenFormInStudio,
}) => {
  const { lang, t } = useLanguage();
  const { ref, inView } = useInView();

  return (
    <section id="uscis-forms" className="border-t border-[#ededed]/8 py-16 sm:py-20">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-4 sm:px-6 space-y-8 ${
          inView ? 'animate-fade-up' : 'opacity-0'
        }`}
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl">
            {t.landing.formsTitle}
          </h2>
          <p className="text-base text-[#a1a1a6]">{t.landing.formsSubhead}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {USCIS_FORMS.map((form) => (
            <button
              key={form.code}
              type="button"
              onClick={() => onOpenFormInStudio(form.code)}
              className="studio-card graphite-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#ededed]">
                    {form.code === 'DS-160' ? 'DS-160' : `Form ${form.code}`}
                  </span>
                  <span className="studio-raised rounded px-2 py-0.5 font-mono text-xs text-[#a1a1a6]">
                    {lang === 'es' ? form.esBadge : form.enBadge}
                  </span>
                </div>
                <div className="text-base font-medium text-[#ededed]">
                  {lang === 'es' ? form.esTitle : form.enTitle}
                </div>
                <p className="text-xs leading-relaxed text-[#a1a1a6]">
                  {lang === 'es' ? form.esNote : form.enNote}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-[#ededed] group-hover:underline">
                <span>{t.landing.formsOpenBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
              </div>
            </button>
          ))}
        </div>

        {/* Pharmacy 4x6 Print Savings Callout */}
        <div className="studio-raised rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#ededed]/10 bg-[#19191b] text-[#4cc38a]">
              <Printer className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <div className="space-y-1">
              <div className="text-sm font-medium text-[#ededed]">{t.landing.pharmacyTitle}</div>
              <p className="text-xs leading-relaxed text-[#a1a1a6]">{t.landing.pharmacyDesc}</p>
            </div>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#85858b] shrink-0">
            4×6 · 5×7 · 8.5×11 in
          </span>
        </div>
      </div>
    </section>
  );
};
