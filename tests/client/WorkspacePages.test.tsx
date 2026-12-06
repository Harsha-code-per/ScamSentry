// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App.js';

function mockJsonResponse(body: unknown, status = 200): Promise<Response> {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

function stubWorkspaceFetch(options?: { readonly failDrills?: boolean }): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.includes('/api/health')) {
        return mockJsonResponse({ status: 'ok', aiLiveConfigured: true, engineVersion: '1.0.0' });
      }
      if (url.includes('/api/inspect-url')) {
        return mockJsonResponse({
          finding: {
            rawUrl: 'https://sbi.login-verify.xyz/kyc',
            hostname: 'sbi.login-verify.xyz',
            protocol: 'https',
            path: '/kyc',
            riskScore: 76,
            verdict: 'HIGH_RISK',
            impersonatedBrand: 'State Bank of India (SBI)',
            flags: [
              {
                id: 'brand-lookalike-keyword',
                label: 'Brand impersonation',
                severity: 'high',
                detail: 'Spoofs SBI.',
              },
            ],
          },
          safeGuidance: [],
          anatomy: {
            schemeLabel: 'HTTPS',
            subdomainLabel: 'sbi',
            registrableDomain: 'login-verify.xyz',
            tldLabel: '.xyz',
            queryLabel: '(none)',
          },
        });
      }
      if (url.includes('/api/prevention/drills')) {
        if (options?.failDrills) {
          return mockJsonResponse({ error: { message: 'Drill load error' } }, 500);
        }
        return mockJsonResponse({
          drills: [
            {
              id: 'd-1',
              channel: 'phishing_message',
              sender: '+91-98000',
              prompt: 'Update KYC at https://fake.xyz',
              isScam: true,
              keyRedFlag: 'Fake .xyz link',
              explanation: 'Banks use official domains.',
            },
          ],
        });
      }
      return mockJsonResponse({
        totalScans: 1,
        highRiskCount: 1,
        suspiciousCount: 0,
        safeCount: 0,
        channelCounts: {},
      });
    }),
  );
}

describe('App routing and workspace pages', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState(null, '', '/');
  });

  it('switches LandingPage language, opens URL Forensics, validates short URL, and runs sample URL', async () => {
    const user = userEvent.setup();
    stubWorkspaceFetch();
    render(<App />);

    expect(screen.getByRole('heading', { name: /Pause before you tap/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Switch interface language/ }));
    expect(screen.getByRole('heading', { name: /लिंक दबाने से पहले रुकें/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /English/ }));

    await user.click(screen.getByRole('link', { name: 'Inspect a Website Link' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Website & Link Forensics' })).toBeInTheDocument();
    });

    const urlField = screen.getByLabelText(/Website URL/);
    await user.clear(urlField);
    await user.type(urlField, 'ab');
    await user.click(screen.getByRole('button', { name: 'Inspect Website Anatomy' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 4 characters');

    await user.click(screen.getByRole('button', { name: 'Fake SBI KYC (.xyz)' }));
    await waitFor(() => {
      expect(screen.getByText(/Suspected Brand Impersonation/)).toBeInTheDocument();
    });
  });

  it('toggles sidebar collapse, handles popstate, navigates modules, and scores drills', async () => {
    const user = userEvent.setup();
    stubWorkspaceFetch();
    window.history.pushState(null, '', '/app/social-engineering');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Social-Engineering/ })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();

    const drillLink = screen.getAllByRole('link', { name: /Prevention Drill/ }).at(0);
    if (drillLink) await user.click(drillLink);
    await waitFor(() => {
      expect(screen.getByText(/Update KYC/)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Mark as Safe' }));
    expect(screen.getByText(/Watch closely:/)).toBeInTheDocument();

    window.dispatchEvent(new PopStateEvent('popstate'));
  });
});

describe('Workspace error paths and landing cards', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState(null, '', '/');
  });

  it('displays error box when PreventionPage drills or URL inspector fail', async () => {
    const user = userEvent.setup();
    stubWorkspaceFetch({ failDrills: true });
    window.history.pushState(null, '', '/app/prevention');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Drill load error');
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(() => mockJsonResponse({ error: { message: 'URL lookup failed' } }, 500)),
    );
    const urlTab = screen.getAllByRole('link', { name: /URL Forensics/ }).at(0);
    if (urlTab) await user.click(urlTab);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Website & Link Forensics' })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: 'Inspect Website Anatomy' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('URL lookup failed');
    });
  });

  it('navigates from LandingPage hero and surface card links into Scanner', async () => {
    const user = userEvent.setup();
    stubWorkspaceFetch();
    render(<App />);
    const openModuleLinks = screen.getAllByRole('link', { name: 'Open module →' });
    const firstCardLink = openModuleLinks.at(0);
    expect(firstCardLink).toBeDefined();
    if (firstCardLink) await user.click(firstCardLink);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Threat Scanner/ })).toBeInTheDocument();
    });
  });
});
