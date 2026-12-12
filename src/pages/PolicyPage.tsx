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
    <div className="theme-studio min-h-screen flex flex-col overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-[#ededed]/10 bg-[#0f0f10]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ededed]/10 bg-[#19191b] px-3 text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 ease-unslop"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.common.home}</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-[#ededed]">
              <span style={{ viewTransitionName: 'brand-mark' }} className="inline-flex">
                <BrandMark className="h-4 w-4" />
              </span>
              <span>{t.common.brand}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle variant="studio" />
            <button
              type="button"
              onClick={onNavigateStudio}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#ededed] px-3.5 text-xs font-medium text-[#0f0f10] hover:bg-white transition-colors duration-150 ease-unslop"
            >
              {t.common.openStudio}
            </button>
          </div>
        </div>
      </header>

      <main id="app-main" tabIndex={-1} className="flex-1 py-12 sm:py-16 focus:outline-none">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 animate-fade-up">
          <div className="font-mono text-xs tabular-nums text-[#85858b]">
            {t.policies.lastUpdated}
          </div>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#ededed] sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#a1a1a6]">{doc.intro}</p>

          <div className="mt-8 studio-card rounded-2xl divide-y divide-[#ededed]/8">
            {doc.sections.map((section) => (
              <section key={section.heading} className="p-6 space-y-2">
                <h2 className="text-base font-medium text-[#ededed]">{section.heading}</h2>
                <p className="text-sm leading-relaxed text-[#a1a1a6]">{section.body}</p>
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};
