import { describe, expect, it } from 'vitest';
import { assessThreatDeterministic } from '../../../../src/server/features/scam-analysis/service.js';
import type { AnalyzeThreatRequest } from '../../../../src/shared/types/contracts.js';

function baseReq(overrides: Partial<AnalyzeThreatRequest>): AnalyzeThreatRequest {
  return {
    content: '',
    claimedSenderOrUrl: '',
    channel: 'auto',
    audience: 'self',
    exposure: 'not_clicked',
    locale: 'en',
    ...overrides,
  };
}

describe('scam-analysis deterministic engine', () => {
  it('flags phishing KYC SMS with lookalike domain, urgency, and OTP request as HIGH_RISK', () => {
    const res = assessThreatDeterministic(
      baseReq({
        content:
          'Dear Customer, your SBI KYC is pending. Account will be blocked within 2 hours at http://sbi-kyc.xyz. Share OTP to verify.',
      }),
    );
    expect(res.verdict).toBe('HIGH_RISK');
    expect(res.riskScore).toBeGreaterThanOrEqual(65);
    expect(res.confidenceLabel).toBe('High');
    expect(res.signals.some((s) => s.id === 'credential-harvest')).toBe(true);
    expect(res.signals.some((s) => s.id === 'phishing-link')).toBe(true);
  });

  it('detects fake job offers, UPI QR traps, and social engineering secrecy demands', () => {
    const offer = assessThreatDeterministic(
      baseReq({
        content:
          'Congratulations! You won lucky draw. Work from home earn Rs 3500 daily, pay registration fee via UPI.',
      }),
    );
    expect(offer.detectedChannel).toBe('fake_offer');
    expect(offer.verdict).toBe('HIGH_RISK');

    const social = assessThreatDeterministic(
      baseReq({
        content:
          'Hi new number, stuck at airport. Please keep this confidential and scan QR to receive refund.',
      }),
    );
    expect(social.detectedChannel).toBe('social_engineering');
    expect(social.verdict).toBe('HIGH_RISK');
  });

  it('infers email and website channels accurately when channel is auto', () => {
    const email = assessThreatDeterministic(
      baseReq({
        content: 'Subject: Final warning. Verify login at https://bit.ly/reset-now',
      }),
    );
    expect(email.detectedChannel).toBe('suspicious_email');

    const siteOnly = assessThreatDeterministic(
      baseReq({
        content: 'https://hdfc-kyc-update.xyz/login',
      }),
    );
    expect(siteOnly.detectedChannel).toBe('fraudulent_website');

    const suspicious = assessThreatDeterministic(
      baseReq({
        claimedSenderOrUrl: 'https://bit.ly/check-now',
        content: 'Please verify your account within 2 hours before it expires.',
      }),
    );
    expect(suspicious.verdict).toBe('SUSPICIOUS');
    expect(suspicious.confidenceLabel).toBe('High');

    const singleUrgency = assessThreatDeterministic(
      baseReq({
        content: 'Your service reminder expires within 24 hours.',
      }),
    );
    expect(singleUrgency.confidenceLabel).toBe('Moderate');
  });

  it('keeps genuine IRCTC and official bank notices in LIKELY_SAFE (negative cases)', () => {
    const genuine = assessThreatDeterministic(
      baseReq({
        claimedSenderOrUrl: 'VM-IRCTCi',
        content:
          'PNR 4829104521 confirmed for Train 12723. View ticket in official IRCTC app or https://www.irctc.co.in.',
      }),
    );
    expect(genuine.verdict).toBe('LIKELY_SAFE');
    expect(genuine.riskScore).toBe(0);
    expect(genuine.confidenceLabel).toBe('Baseline');
  });
});
