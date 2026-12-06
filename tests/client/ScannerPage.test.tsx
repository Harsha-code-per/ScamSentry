// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScannerPage } from '../../src/client/pages/ScannerPage.js';

const SCORE_BY_VERDICT = { HIGH_RISK: 86, SUSPICIOUS: 40, LIKELY_SAFE: 0 } as const;

function makeAnalyzePayload(verdict: 'HIGH_RISK' | 'SUSPICIOUS' | 'LIKELY_SAFE', cached = false) {
  return {
    analysisId: 'a-1',
    detectedChannel: 'phishing_message',
    riskScore: SCORE_BY_VERDICT[verdict],
    verdict,
    confidenceLabel: 'High',
    signals:
      verdict === 'LIKELY_SAFE'
        ? []
        : [
            {
              id: 'credential-harvest',
              title: 'Requests OTP',
              severity: 'high',
              tactic: 'technical_deception',
              weight: 42,
              explanation: 'Banks never ask for OTP.',
              matchedQuote: 'Share OTP',
            },
          ],
    urlFindings: [],
    tacticBreakdown: [{ tactic: 'technical_deception', score: 84, active: true }],
    actionPlan: [
      {
        id: 'freeze-1930',
        priority: 'immediate',
        title: 'Call 1930 immediately & freeze your bank/UPI account',
        detail: 'Keep your UTR reference ready.',
        officialLinkLabel: 'Call National Cyber Crime Helpline 1930',
        officialLinkHref: 'tel:1930',
      },
    ],
    explanation: {
      headlineSummary: 'Risk summary headline for user.',
      plainLanguageWhy: 'Detailed forensic explanation.',
      manipulationSummary: 'Urgency and technical deception.',
      verifiedQuotes: ['Share OTP'],
      familyShareTip: 'Never tap KYC links.',
    },
    explanationSource: cached ? 'gemini-ai' : 'deterministic-fallback',
    modelUsed: cached ? 'gemini-2.5-flash-lite' : 'deterministic-rules-v1',
    cacheHit: cached,
    analyzedAtIso: new Date().toISOString(),
  };
}

describe('ScannerPage UI flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates empty submissions, sends context options, copies family warning, and focuses verdict heading', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(makeAnalyzePayload('HIGH_RISK', true)), { status: 200 }),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(<ScannerPage locale="en" />);

    await user.click(screen.getByRole('button', { name: 'Check for Scams' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter at least 8 characters');

    await user.click(screen.getByRole('button', { name: 'SBI KYC SMS' }));
    await user.type(screen.getByLabelText(/Sender number/), '-test');
    await user.click(screen.getByLabelText('SMS / WhatsApp'));
    await user.click(screen.getByLabelText('Helping a parent / elder'));
    await user.click(screen.getByLabelText('Sent money / UPI'));
    await user.click(screen.getByRole('button', { name: 'Check for Scams' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /HIGH RISK/ })).toBeInTheDocument();
    });
    expect(document.activeElement?.tagName).toBe('H2');

    await user.click(screen.getByRole('button', { name: 'Copy Family Warning Alert' }));
    await waitFor(() => {
      expect(screen.getByText(/Copied warning summary/)).toBeInTheDocument();
    });
    expect(writeText).toHaveBeenCalledTimes(1);
  });

  it('renders Hindi verdicts, safe/suspicious states, and API failure alerts', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(makeAnalyzePayload('LIKELY_SAFE')), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(makeAnalyzePayload('SUSPICIOUS')), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: 'Service paused' } }), { status: 500 }),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(<ScannerPage locale="hi" />);
    await user.type(
      screen.getByLabelText(/संदिग्ध संदेश/),
      'Official PNR ticket confirmed on irctc.co.in',
    );
    await user.click(screen.getByRole('button', { name: 'धोखाधड़ी की जांच करें' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /कम जोखिम/ })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'धोखाधड़ी की जांच करें' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /संदिग्ध:/ })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'धोखाधड़ी की जांच करें' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Service paused');
    });
  });
});
