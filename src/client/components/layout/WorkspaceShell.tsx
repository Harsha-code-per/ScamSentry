/**
 * Multi-module workspace shell with full-height sidebar on desktop (zero redundant topbar),
 * compact mobile header/tab bar on small screens, and focus management on route changes.
 * Collaborators: WorkspaceNav.tsx, BrandLogo.tsx
 * Governs: ACCESSIBILITY.md › Landmarks and Focus Management
 */
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import type { AppRoute } from '../../types/ui-state.js';
import { BrandLogo } from './BrandLogo.js';
import { MobileBottomTabs, SidebarRail } from './WorkspaceNav.js';

/** Props for WorkspaceShell wrapper component. */
export interface WorkspaceShellProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
  readonly children: ReactNode;
}

function MobileCompactHeader({
  locale,
  onToggleLocale,
  onNavigate,
}: {
  readonly locale: Locale;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <header className="ws-mobile-header">
      <a
        href="/"
        className="ws-mobile-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
      >
        <BrandLogo size={24} />
        <span>{copy.brandTitle}</span>
      </a>
      <button
        type="button"
        className="landing-lang-btn"
        lang={locale === 'en' ? 'hi' : 'en'}
        aria-label={copy.switchLanguageLabel}
        onClick={onToggleLocale}
      >
        {copy.switchLanguageCompact}
      </button>
    </header>
  );
}

/** Wrap workspace pages with full-height sidebar, mobile navigation, and skip link. */
export function WorkspaceShell({
  route,
  locale,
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
        onToggleLocale={onToggleLocale}
        onNavigate={onNavigate}
      />
      <div className="ws-main-column">
        <MobileCompactHeader
          locale={locale}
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
