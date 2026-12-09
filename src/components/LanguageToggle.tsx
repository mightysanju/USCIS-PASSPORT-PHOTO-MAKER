import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageToggleProps {
  variant: 'warm' | 'studio';
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ variant }) => {
  const { lang, setLang, t } = useLanguage();

  const isWarm = variant === 'warm';

  return (
    <div
      role="group"
      aria-label={lang === 'en' ? t.common.switchToEs : t.common.switchToEn}
      className={`inline-flex h-8 lg:h-9 items-center rounded-lg border p-0.5 font-mono text-xs tabular-nums ${
        isWarm
          ? 'border-[#1f1b16]/12 bg-[#fdfbf7] text-[#5e554a]'
          : 'border-[#ededed]/10 bg-[#19191b] text-[#a1a1a6]'
      }`}
    >
      <span className="hidden sm:inline-flex items-center pl-2 pr-1">
        <Languages className="h-3.5 w-3.5" strokeWidth={1.5} />
      </span>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`h-full rounded-md px-2 font-medium transition-colors duration-150 ease-unslop ${
          lang === 'en'
            ? isWarm
              ? 'bg-[#1f1b16] text-[#fdfbf7]'
              : 'bg-[#ededed] text-[#0f0f10]'
            : isWarm
            ? 'hover:text-[#1f1b16]'
            : 'hover:text-[#ededed]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('es')}
        aria-pressed={lang === 'es'}
        className={`h-full rounded-md px-2 font-medium transition-colors duration-150 ease-unslop ${
          lang === 'es'
            ? isWarm
              ? 'bg-[#1f1b16] text-[#fdfbf7]'
              : 'bg-[#ededed] text-[#0f0f10]'
            : isWarm
            ? 'hover:text-[#1f1b16]'
            : 'hover:text-[#ededed]'
        }`}
      >
        ES
      </button>
    </div>
  );
};
