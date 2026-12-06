/**
 * Root React application orchestrating route code-splitting, bilingual locale state, and engine status.
 * Lazy-loads workspace modules so the Landing Page first paint stays lean and fast.
 * Collaborators: src/client/pages/*, src/client/hooks/use-locale.ts, src/client/lib/router.ts
 * Governs: EFFICIENCY.md › Route Code-Splitting, ACCESSIBILITY.md › Landmarks
 */
import { lazy, Suspense, useEffect, useState, type JSX } from 'react';
import { WorkspaceShell } from './components/layout/WorkspaceShell.js';
import { UI_COPY } from './config/labels.js';
import { useLocale } from './hooks/use-locale.js';
import { fetchHealthApi } from './lib/api-client.js';
import { navigateToRoute, resolveRoute } from './lib/router.js';
import { LandingPage } from './pages/LandingPage.js';
import type { AppRoute } from './types/ui-state.js';

const ScannerPage = lazy(() =>
  import('./pages/ScannerPage.js').then((mod) => ({ default: mod.ScannerPage })),
);
const UrlInspectorPage = lazy(() =>
  import('./pages/UrlInspectorPage.js').then((mod) => ({ default: mod.UrlInspectorPage })),
);
const SocialEngineeringPage = lazy(() =>
  import('./pages/SocialEngineeringPage.js').then((mod) => ({
    default: mod.SocialEngineeringPage,
  })),
);
const PreventionPage = lazy(() =>
  import('./pages/PreventionPage.js').then((mod) => ({ default: mod.PreventionPage })),
);

function renderWorkspacePage(route: Exclude<AppRoute, '/'>, locale: 'en' | 'hi'): JSX.Element {
  if (route === '/app/url-inspector') {
    return <UrlInspectorPage locale={locale} />;
  }
  if (route === '/app/social-engineering') {
    return <SocialEngineeringPage locale={locale} />;
  }
  if (route === '/app/prevention') {
    return <PreventionPage locale={locale} />;
  }
  return <ScannerPage locale={locale} />;
}

/** Root ScamSentry application component. */
export function App(): JSX.Element {
  const { locale, toggleLocale } = useLocale('en');
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));
  const [aiLive, setAiLive] = useState(false);

  useEffect(() => {
    const onPopState = (): void => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchHealthApi()
      .then((res) => {
        if (active) {
          setAiLive(res.aiLiveConfigured);
        }
      })
      .catch((err: unknown) => {
        if (active && err instanceof Error) {
          setAiLive(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = (nextRoute: AppRoute): void => {
    navigateToRoute(nextRoute);
    setRoute(nextRoute);
  };

  const copy = UI_COPY[locale];
  const statusText = aiLive ? copy.statusLiveAi : copy.statusFallback;

  if (route === '/') {
    return (
      <LandingPage
        locale={locale}
        statusText={statusText}
        onToggleLocale={toggleLocale}
        onNavigate={handleNavigate}
      />
    );
  }

  return (
    <WorkspaceShell
      route={route}
      locale={locale}
      statusText={statusText}
      onToggleLocale={toggleLocale}
      onNavigate={handleNavigate}
    >
      <Suspense fallback={<p role="status">Loading ScamSentry module…</p>}>
        {renderWorkspacePage(route, locale)}
      </Suspense>
    </WorkspaceShell>
  );
}
