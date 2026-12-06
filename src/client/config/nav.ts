/**
 * Navigation definitions for the workspace sidebar and mobile tab bar.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Landmarks & Navigation
 */
import type { Locale } from '../../shared/types/contracts.js';
import type { AppRoute } from '../types/ui-state.js';

/** Single workspace navigation destination. */
export interface WorkspaceNavItem {
  readonly to: Exclude<AppRoute, '/'>;
  readonly shortCode: string;
  readonly labelEn: string;
  readonly labelHi: string;
}

/** Ordered workspace routes displayed in desktop rail and mobile bottom bar. */
export const WORKSPACE_NAV: readonly WorkspaceNavItem[] = [
  { to: '/app/scanner', shortCode: 'SC', labelEn: 'Threat Scanner', labelHi: 'स्कैम स्कैनर' },
  { to: '/app/url-inspector', shortCode: 'URL', labelEn: 'URL Forensics', labelHi: 'लिंक जांच' },
  {
    to: '/app/social-engineering',
    shortCode: 'SE',
    labelEn: 'Manipulation Lab',
    labelHi: 'दबाव के तरीके',
  },
  { to: '/app/prevention', shortCode: 'PV', labelEn: 'Prevention Drill', labelHi: 'बचाव अभ्यास' },
];

/** Resolve localized label for a workspace navigation item. */
export function getNavLabel(item: WorkspaceNavItem, locale: Locale): string {
  return locale === 'hi' ? item.labelHi : item.labelEn;
}
