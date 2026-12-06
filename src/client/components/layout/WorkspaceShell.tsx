/**
 * Multi-module workspace shell with collapsible desktop sidebar, mobile tab bar, and focus management.
 * Moves keyboard focus to <main> on route transitions for effortless screen-reader navigation.
 * Collaborators: WorkspaceNav.tsx, BrandLogo.tsx
 * Governs: ACCESSIBILITY.md › Landmarks and Focus Management
 */
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV } from '../../config/nav.js';
import type { AppRoute } from '../../types/ui-state.js';
import { BrandLogo } from './BrandLogo.js';
import { MobileBottomTabs, SidebarRail } from './WorkspaceNav.js';

/** Props for WorkspaceShell wrapper component. */
export interface WorkspaceShellProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly statusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
  readonly children: ReactNode;
}

function getCurrentLabel(route: Exclude<AppRoute, '/'>, locale: Locale): string {
  const match = WORKSPACE_NAV.find((item) => item.to === route);
  return match ? getNavLabel(match, locale) : '';
}

function WorkspaceTopbar({
  route,
  locale,
  statusText,
  onToggleLocale,
  onNavigate,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly statusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <header className="ws-topbar">
      <div className="ws-topbar-left">
        <a
          href="/"
          className="ws-topbar-mobile-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <BrandLogo size={24} />
          <span>{copy.brandTitle}</span>
        </a>
        <div className="ws-breadcrumb" aria-label="Breadcrumb">
          <span className="ws-crumb-root">{copy.brandTitle}</span>
          <span aria-hidden="true">/</span>
          <span className="ws-crumb-current">{getCurrentLabel(route, locale)}</span>
        </div>
      </div>
      <div className="ws-topbar-right">
        <span className="ws-live-badge" role="status" aria-live="polite">
          <span className="status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </span>
        <button
          type="button"
          className="landing-lang-btn"
          lang={locale === 'en' ? 'hi' : 'en'}
          aria-label={copy.switchLanguageLabel}
          onClick={onToggleLocale}
        >
          {copy.switchLanguageCompact}
        </button>
      </div>
    </header>
  );
}

/** Wrap workspace pages with persistent sidebar, topbar, mobile tabs, and skip link. */
export function WorkspaceShell({
  route,
  locale,
  statusText,
  onToggleLocale,
  onNavigate,
  children,
}: WorkspaceShellProps): JSX.Element {
  const copy = UI_COPY[locale];
  const [collapsed, setCollapsed] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <div className="ws-layout">
      <a className="skip-link" href="#ws-main">
        {copy.skipToMain}
      </a>
      <SidebarRail
        route={route}
        locale={locale}
        collapsed={collapsed}
        onToggleCollapse={() => {
          setCollapsed((prev) => !prev);
        }}
        onNavigate={onNavigate}
      />
      <div className="ws-main-column">
        <WorkspaceTopbar
          route={route}
          locale={locale}
          statusText={statusText}
          onToggleLocale={onToggleLocale}
          onNavigate={onNavigate}
        />
        <main id="ws-main" ref={mainRef} className="ws-main" tabIndex={-1}>
          {children}
        </main>
        <MobileBottomTabs route={route} locale={locale} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
