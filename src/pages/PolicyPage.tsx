import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { Footer } from '../components/Footer';
import { LanguageToggle } from '../components/LanguageToggle';
import { useLanguage } from '../i18n/LanguageContext';

export type PolicyKind = 'privacy' | 'terms' | 'about';

interface PolicyPageProps {
  kind: PolicyKind;
  onNavigateHome: () => void;
  onNavigateStudio: () => void;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({
  kind,
  onNavigateHome,
  onNavigateStudio,
}) => {
  const { t } = useLanguage();
  const doc = t.policies[kind];

  useEffect(() => {
    document.title = `${doc.title} — ${t.common.brand}`;
  }, [doc.title, t.common.brand]);

  return (
    <div className="theme-warm min-h-screen flex flex-col overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-[#1f1b16]/10 bg-[#f7f4ee]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#1f1b16]/12 bg-[#fdfbf7] px-3 text-xs font-medium text-[#1f1b16] hover:bg-[#efe9df] transition-colors duration-150 ease-unslop"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.common.home}</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#1f1b16]">
              <BrandMark className="h-4 w-4" />
              <span>{t.common.brand}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle variant="warm" />
            <button
              type="button"
              onClick={onNavigateStudio}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1f1b16] px-3.5 text-xs font-medium text-[#fdfbf7] hover:bg-[#352f27] transition-colors duration-150 ease-unslop"
            >
              {t.common.openStudio}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 sm:py-16">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 animate-fade-up">
          <div className="font-mono text-xs tabular-nums text-[#7b7266]">
            {t.policies.lastUpdated}
          </div>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#1f1b16] sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#5e554a]">{doc.intro}</p>

          <div className="mt-8 warm-card rounded-2xl divide-y divide-[#1f1b16]/8">
            {doc.sections.map((section) => (
              <section key={section.heading} className="p-6 space-y-2">
                <h2 className="text-base font-medium text-[#1f1b16]">{section.heading}</h2>
                <p className="text-sm leading-relaxed text-[#5e554a]">{section.body}</p>
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};
