import { useCallback, useEffect, useState } from 'react';
import { PHOTO_PRESETS } from './config/presets';
import { LanguageProvider } from './i18n/LanguageContext';
import { LandingPage } from './pages/LandingPage';
import { StudioPage } from './pages/StudioPage';
import { PresetId } from './types/photo';

interface RouteState {
  isStudio: boolean;
  search: string;
}

function parseRoute(): RouteState {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#')) {
    const raw = hash.slice(1);
    const qIdx = raw.indexOf('?');
    const hashPath = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    const hashSearch = qIdx >= 0 ? raw.slice(qIdx) : '';
    return {
      isStudio: hashPath.startsWith('/studio'),
      search: hashSearch,
    };
  }

  return {
    isStudio:
      window.location.pathname.endsWith('/studio') || window.location.pathname === '/studio',
    search: window.location.search,
  };
}

function AppRouter() {
  const [route, setRoute] = useState<RouteState>(parseRoute);

  useEffect(() => {
    const onRouteChange = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  const handleOpenStudio = useCallback((query?: string) => {
    window.location.hash = query ? `/studio?${query}` : '/studio';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigateHome = useCallback(() => {
    window.location.hash = '/';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (route.isStudio) {
    const params = new URLSearchParams(route.search);
    const presetParam = params.get('preset') as PresetId | null;
    const validPresetId: PresetId =
      presetParam && presetParam in PHOTO_PRESETS ? presetParam : 'uscis';
    const autoDemo = params.get('demo') === '1';
    const autoCamera = params.get('camera') === '1';

    return (
      <StudioPage
        initialPresetId={validPresetId}
        autoDemo={autoDemo}
        autoCamera={autoCamera}
        onNavigateHome={handleNavigateHome}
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
