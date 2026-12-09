import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Lang, TRANSLATIONS, TranslationDict } from './translations';

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: TranslationDict;
}

const SESSION_KEY = 'clearpass_session_lang';
const LEGACY_LOCAL_KEY = 'clearpass_lang';

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLang(): Lang {
  // Always default to English unless explicitly requested via URL (?lang=es)
  // or toggled within the active browser session.
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_KEY);
  } catch {
    // Ignore storage access errors
  }

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const hashQuery = window.location.hash.includes('?')
      ? new URLSearchParams(window.location.hash.split('?')[1])
      : null;
    const urlLang = searchParams.get('lang') ?? hashQuery?.get('lang');
    if (urlLang === 'es') return 'es';
    if (urlLang === 'en') return 'en';

    const sessionVal = window.sessionStorage.getItem(SESSION_KEY);
    if (sessionVal === 'es') return 'es';
  } catch {
    // Ignore storage access errors
  }

  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.sessionStorage.setItem(SESSION_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  useEffect(() => {
    const dict = TRANSLATIONS[lang];
    document.documentElement.lang = lang;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', dict.landing.metaDescription);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', dict.landing.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', dict.landing.metaDescription);
    }
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) {
      ogLocale.setAttribute('content', lang === 'es' ? 'es_US' : 'en_US');
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang(lang === 'en' ? 'es' : 'en'),
      t: TRANSLATIONS[lang],
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
