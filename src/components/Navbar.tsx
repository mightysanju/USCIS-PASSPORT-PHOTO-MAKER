import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandMark } from './BrandMark';
import { LanguageToggle } from './LanguageToggle';

interface NavbarProps {
  onNavigateStudio: (query?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigateStudio }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-[#ededed]/10 bg-[#0f0f10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#/"
          className="flex items-center gap-2.5 text-[#ededed] hover:opacity-80 transition-opacity duration-150 ease-unslop"
        >
          <span style={{ viewTransitionName: 'brand-mark' }} className="inline-flex">
            <BrandMark className="h-5 w-5 text-[#ededed]" />
          </span>
          <span className="text-base font-medium tracking-tight">{t.common.brand}</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[#a1a1a6]">
          <a
            href="#requirements"
            className="hover:text-[#ededed] transition-colors duration-150 ease-unslop"
          >
            {t.common.specs}
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#ededed] transition-colors duration-150 ease-unslop"
          >
            {t.common.howItWorks}
          </a>
          <a
            href="#faq"
            className="hover:text-[#ededed] transition-colors duration-150 ease-unslop"
          >
            {t.common.faq}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle variant="studio" />

          <button
            type="button"
            onClick={() => onNavigateStudio()}
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
          >
            {t.common.openStudio}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ededed]/10 bg-[#19191b] text-[#ededed] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#ededed]/10 bg-[#19191b] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm">
            <a
              href="#requirements"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center rounded-lg px-3 text-[#ededed] hover:bg-[#232325]"
            >
              {t.common.specs}
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center rounded-lg px-3 text-[#ededed] hover:bg-[#232325]"
            >
              {t.common.howItWorks}
            </a>
            <a
              href="#faq"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center rounded-lg px-3 text-[#ededed] hover:bg-[#232325]"
            >
              {t.common.faq}
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateStudio();
              }}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#0f0f10]"
            >
              {t.common.openStudio}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
