/**
 * Desktop sidebar rail and mobile bottom tab bar navigation components with minimal geometric icons.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx, src/client/config/nav.ts
 * Governs: ACCESSIBILITY.md › Landmarks and Navigation
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV } from '../../config/nav.js';
import type { AppRoute } from '../../types/ui-state.js';
import { BrandLogo } from './BrandLogo.js';

const NAV_ICON_PATHS: Readonly<Record<Exclude<AppRoute, '/'>, string>> = {
  '/app/scanner': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35',
  '/app/url-inspector':
    'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  '/app/social-engineering': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4l2.5 2.5',
  '/app/prevention': 'M12 2L4 6v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V6l-8-4Z',
};

function NavIcon({ route }: { readonly route: Exclude<AppRoute, '/'> }): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d={NAV_ICON_PATHS[route]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SidebarNavList({
  route,
  locale,
  collapsed,
  onNavigate,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <nav aria-label="Primary modules">
      <ul className="ws-nav-list">
        {WORKSPACE_NAV.map((item) => (
          <li key={item.to}>
            <a
              href={item.to}
              className="ws-nav-link"
              aria-current={route === item.to ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.to);
              }}
            >
              <NavIcon route={item.to} />
              {!collapsed && <span>{getNavLabel(item, locale)}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Render collapsible desktop workspace navigation rail. */
export function SidebarRail({
  route,
  locale,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <aside className={`ws-sidebar${collapsed ? ' collapsed' : ''}`} aria-label="Workspace tools">
      <div className="ws-sidebar-header">
        <a
          href="/"
          className="ws-brand-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <BrandLogo size={28} />
          {!collapsed && <span>{copy.brandTitle}</span>}
        </a>
        <button
          type="button"
          className="ws-collapse-btn"
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapse}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>
      <SidebarNavList route={route} locale={locale} collapsed={collapsed} onNavigate={onNavigate} />
      {!collapsed && <p className="ws-sidebar-footer">{copy.privacyGuarantee}</p>}
    </aside>
  );
}

/** Render fixed mobile bottom tab bar for workspace navigation on small screens. */
export function MobileBottomTabs({
  route,
  locale,
  onNavigate,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <nav className="ws-mobile-tabs" aria-label="Mobile workspace navigation">
      {WORKSPACE_NAV.map((item) => (
        <a
          key={item.to}
          href={item.to}
          className="ws-mobile-tab"
          aria-current={route === item.to ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(item.to);
          }}
        >
          {getNavLabel(item, locale)}
        </a>
      ))}
    </nav>
  );
}
