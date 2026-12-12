import { useCallback, useEffect, useRef, useState } from 'react';
import { PHOTO_PRESETS } from './config/presets';
import { USCIS_FORMS, UscisFormCode } from './config/uscisForms';
import { LanguageProvider } from './i18n/LanguageContext';
import { LandingPage } from './pages/LandingPage';
import { PolicyKind, PolicyPage } from './pages/PolicyPage';
import { StudioPage } from './pages/StudioPage';
import { PresetId } from './types/photo';
import { runViewTransition } from './utils/viewTransitions';

interface RouteState {
  page: 'landing' | 'studio' | PolicyKind;
  search: string;
}

function parseRoute(): RouteState {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#')) {
    const raw = hash.slice(1);
    const qIdx = raw.indexOf('?');
    const hashPath = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    const hashSearch = qIdx >= 0 ? raw.slice(qIdx) : '';

    if (hashPath.startsWith('/studio')) return { page: 'studio', search: hashSearch };
    if (hashPath.startsWith('/privacy')) return { page: 'privacy', search: hashSearch };
    if (hashPath.startsWith('/terms')) return { page: 'terms', search: hashSearch };
    if (hashPath.startsWith('/about')) return { page: 'about', search: hashSearch };
    return { page: 'landing', search: hashSearch };
  }

  const path = window.location.pathname;
  if (path.endsWith('/studio') || path === '/studio') {
    return { page: 'studio', search: window.location.search };
  }
  if (path.endsWith('/privacy') || path === '/privacy') {
    return { page: 'privacy', search: window.location.search };
  }
  if (path.endsWith('/terms') || path === '/terms') {
    return { page: 'terms', search: window.location.search };
  }
  if (path.endsWith('/about') || path === '/about') {
    return { page: 'about', search: window.location.search };
  }
  return { page: 'landing', search: window.location.search };
}

function AppRouter() {
  const [route, setRoute] = useState<RouteState>(parseRoute);
  const currentPageRef = useRef<RouteState['page']>(route.page);
  currentPageRef.current = route.page;

  const focusMainContainer = useCallback(() => {
    const target = document.getElementById('app-main') as HTMLElement | null;
    target?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onRouteChange = () => {
      const next = parseRoute();
      const shouldTransition = next.page !== currentPageRef.current;

      const applyRoute = () => {
        setRoute(next);
        if (
          !window.location.hash.startsWith('#requirements') &&
          !window.location.hash.startsWith('#how-it-works') &&
          !window.location.hash.startsWith('#faq')
        ) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      };

      if (shouldTransition) {
        runViewTransition(applyRoute, focusMainContainer);
      } else {
        applyRoute();
      }
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, [focusMainContainer]);

  const handleOpenStudio = useCallback(
    (query?: string) => {
      const nextHash = query ? `/studio?${query}` : '/studio';
      window.location.hash = nextHash;
    },
    []
  );

  const handleNavigateHome = useCallback(() => {
    window.location.hash = '/';
  }, []);

  if (route.page === 'studio') {
    const params = new URLSearchParams(route.search);
    const presetParam = params.get('preset') as PresetId | null;
    const validPresetId: PresetId =
      presetParam && presetParam in PHOTO_PRESETS ? presetParam : 'uscis';
    const formParam = params.get('form') as UscisFormCode | null;
    const validFormCode: UscisFormCode =
      formParam && USCIS_FORMS.some((f) => f.code === formParam) ? formParam : 'I-765';
    const autoDemo = params.get('demo') === '1';
    const autoCamera = params.get('camera') === '1';

    return (
      <StudioPage
        initialPresetId={validPresetId}
        initialFormCode={validFormCode}
        autoDemo={autoDemo}
        autoCamera={autoCamera}
        onNavigateHome={handleNavigateHome}
      />
    );
  }

  if (route.page === 'privacy' || route.page === 'terms' || route.page === 'about') {
    return (
      <PolicyPage
        kind={route.page}
        onNavigateHome={handleNavigateHome}
        onNavigateStudio={() => handleOpenStudio()}
      />
    );
  }

  return <LandingPage onNavigateStudio={handleOpenStudio} />;
}

export function App() {
  return (
    <LanguageProvider>
      <AppRouter />
    </LanguageProvider>
  );
}

export default App;
