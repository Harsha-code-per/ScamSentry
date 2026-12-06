/**
 * Desktop sidebar rail (with grouped links and integrated language switcher) and mobile bottom tabs.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx, src/client/config/nav.ts
 * Governs: ACCESSIBILITY.md › Landmarks and Navigation
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV, type WorkspaceNavItem } from '../../config/nav.js';
import type { AppRoute } from '../../types/ui-state.js';
import { BrandLogo } from './BrandLogo.js';
import { LanguageIcon, NavIcon, SidebarToggleIcon } from './SidebarIcons.js';

function SidebarGroup({
  title,
  items,
  route,
  locale,
  collapsed,
  onNavigate,
}: {
  readonly title: string;
  readonly items: readonly WorkspaceNavItem[];
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <div>
      {!collapsed && <p className="ws-nav-section-label">{title}</p>}
      <ul className="ws-nav-list">
        {items.map((item) => {
          const label = getNavLabel(item, locale);
          return (
            <li key={item.to}>
              <a
                href={item.to}
                className="ws-nav-link"
                title={collapsed ? label : undefined}
                aria-label={collapsed ? label : undefined}
                aria-current={route === item.to ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.to);
                }}
              >
                <NavIcon route={item.to} />
                {!collapsed && <span>{label}</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SidebarBottom(props: {
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onToggleLocale: () => void;
}): JSX.Element {
  const { locale, collapsed, onToggleLocale } = props;
  const copy = UI_COPY[locale];

  return (
    <div className="ws-sidebar-bottom">
      <button
        type="button"
        className="ws-sidebar-lang-btn"
        lang={locale === 'en' ? 'hi' : 'en'}
        aria-label={copy.switchLanguageLabel}
        title={copy.switchLanguageLabel}
        onClick={onToggleLocale}
      >
        <LanguageIcon />
        {!collapsed && <span>{copy.switchLanguageCompact}</span>}
      </button>
      {!collapsed && <p className="ws-sidebar-note">{copy.privacyGuarantee}</p>}
    </div>
  );
}

function SidebarHeader(props: {
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const { locale, collapsed, onToggleCollapse, onNavigate } = props;
  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <div className="ws-sidebar-header">
      {!collapsed && (
        <a
          href="/"
          className="ws-brand-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <BrandLogo size={24} />
          <span>{UI_COPY[locale].brandTitle}</span>
        </a>
      )}
      <button
        type="button"
        className="ws-collapse-btn"
        aria-expanded={!collapsed}
        aria-label={label}
        title={label}
        onClick={onToggleCollapse}
      >
        <SidebarToggleIcon />
      </button>
    </div>
  );
}

/** Render collapsible white sidebar where the sidebar toggle icon replaces the brand when closed. */
export function SidebarRail(props: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const { route, locale, collapsed, onToggleCollapse, onToggleLocale, onNavigate } = props;

  return (
    <aside className={`ws-sidebar${collapsed ? ' collapsed' : ''}`} aria-label="Workspace tools">
      <SidebarHeader
        locale={locale}
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        onNavigate={onNavigate}
      />
      <nav aria-label="Primary modules" className="ws-nav-groups">
        <SidebarGroup
          title={locale === 'hi' ? 'जांच' : 'Inspect'}
          items={WORKSPACE_NAV.slice(0, 2)}
          route={route}
          locale={locale}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <SidebarGroup
          title={locale === 'hi' ? 'सुरक्षा' : 'Protection'}
          items={WORKSPACE_NAV.slice(2)}
          route={route}
          locale={locale}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </nav>
      <SidebarBottom locale={locale} collapsed={collapsed} onToggleLocale={onToggleLocale} />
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
