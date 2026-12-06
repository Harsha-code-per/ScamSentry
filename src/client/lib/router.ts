/**
 * Lightweight History API client router mapping browser URLs to AppRoute values.
 * Zero external router dependency keeps initial client bundle minimal.
 * Collaborators: src/client/App.tsx
 * Governs: EFFICIENCY.md › Zero Heavy Libraries
 */
import type { AppRoute } from '../types/ui-state.js';

const KNOWN_ROUTES: ReadonlySet<string> = new Set<AppRoute>([
  '/',
  '/app/scanner',
  '/app/url-inspector',
  '/app/social-engineering',
  '/app/prevention',
]);

/** Resolve current window pathname to a known AppRoute (defaults to '/'). */
export function resolveRoute(pathname: string): AppRoute {
  if (KNOWN_ROUTES.has(pathname)) {
    return pathname as AppRoute;
  }
  if (pathname.startsWith('/app')) {
    return '/app/scanner';
  }
  return '/';
}

/** Push a new browser history state and notify listeners. */
export function navigateToRoute(route: AppRoute): void {
  if (window.location.pathname !== route) {
    window.history.pushState(null, '', route);
  }
}
