// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { navigateToRoute, resolveRoute } from '../../src/client/lib/router.js';

describe('client router', () => {
  it('resolves known, /app fallback, and unknown routes cleanly', () => {
    expect(resolveRoute('/')).toBe('/');
    expect(resolveRoute('/app/scanner')).toBe('/app/scanner');
    expect(resolveRoute('/app/anything')).toBe('/app/scanner');
    expect(resolveRoute('/unknown-page')).toBe('/');

    navigateToRoute('/app/prevention');
    expect(window.location.pathname).toBe('/app/prevention');
    navigateToRoute('/app/prevention');
  });
});
