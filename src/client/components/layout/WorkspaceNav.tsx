/**
 * Desktop sidebar rail and mobile bottom tab bar navigation components for WorkspaceShell.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx, src/client/config/nav.ts
 * Governs: ACCESSIBILITY.md › Landmarks and Navigation
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV } from '../../config/nav.js';
import type { AppRoute } from '../../types/ui-state.js';
import { BrandLogo } from './BrandLogo.js';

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
              <span className="mono" aria-hidden="true">
                {item.shortCode}
              </span>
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
