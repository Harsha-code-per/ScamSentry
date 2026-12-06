/**
 * Crisp inline stroke SVG icons for the workspace sidebar rail and footer controls.
 * Collaborators: src/client/components/layout/WorkspaceNav.tsx
 * Governs: EFFICIENCY.md › Zero Icon Libraries
 */
import type { JSX } from 'react';
import type { AppRoute } from '../../types/ui-state.js';

const NAV_ICON_PATHS: Readonly<Record<Exclude<AppRoute, '/'>, string>> = {
  '/app/scanner': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35',
  '/app/url-inspector':
    'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  '/app/social-engineering': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4l2.5 2.5',
  '/app/prevention': 'M12 2L4 6v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V6l-8-4Z',
};

/** Render navigation icon for each workspace module route. */
export function NavIcon({ route }: { readonly route: Exclude<AppRoute, '/'> }): JSX.Element {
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

/** Render Gemini-style panel toggle icon replacing the logo when the sidebar is closed. */
export function SidebarToggleIcon(): JSX.Element {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="9" y1="4" x2="9" y2="20" />
    </svg>
  );
}

/** Render bilingual globe icon for the sidebar language switcher. */
export function LanguageIcon(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}
