/**
 * Editorial scroll-story scene cards and threat surface definitions for the Landing Page.
 * Collaborators: src/client/components/layout/LandingBands.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Solution Overview
 */
import type { AppRoute } from '../types/ui-state.js';

/** Scene vignette entry in the 4-stage inspection timeline. */
export interface StoryScene {
  readonly time: string;
  readonly title: string;
  readonly body: string;
  readonly vignette: string;
}

/** Threat surface card linking directly to a workspace module. */
export interface SurfaceEntry {
  readonly id: string;
  readonly tone: 'high' | 'warn' | 'safe';
  readonly title: string;
  readonly body: string;
  readonly route: AppRoute;
}

/** Four chronological inspection steps displayed in TimelineBand. */
export const SCENES: readonly StoryScene[] = [
  {
    time: '0.1s',
    title: 'Link dissected',
    body: 'Splits hidden subdomains from the true owner domain and checks lookalike brand spelling.',
    vignette: 'sbi.login-verify.xyz → Real owner: login-verify.xyz',
  },
  {
    time: '0.4s',
    title: 'Pressure decoded',
    body: 'Identifies countdown threats, OTP/PIN demands, UPI QR traps, and secrecy isolation.',
    vignette: '✓ 2-hour block scare · ✓ OTP demand · ✓ Unknown sender',
  },
  {
    time: '1.2s',
    title: 'Plain-language why',
    body: 'Quotes the exact risky phrases from the message so elders and families see why it is unsafe.',
    vignette: '“Account will be blocked within 2 hours”',
  },
  {
    time: '2.0s',
    title: 'Context rescue plan',
    body: 'Orders the next steps by what happened—whether you paused early or already sent money.',
    vignette: '1. Call 1930 · 2. Freeze UPI · 3. Report on Chakshu',
  },
];

/** Digital scam surfaces linking into dedicated workspace views. */
export const SURFACES: readonly SurfaceEntry[] = [
  {
    id: 'surf-sms',
    tone: 'high',
    title: 'Phishing SMS & WhatsApp',
    body: 'Catches fake KYC expiry warnings, courier customs scares, and masked shortlinks.',
    route: '/app/scanner',
  },
  {
    id: 'surf-url',
    tone: 'warn',
    title: 'Fraudulent Websites',
    body: 'Exposes brand lookalikes, Punycode characters, raw IP logins, and @ redirects.',
    route: '/app/url-inspector',
  },
  {
    id: 'surf-offer',
    tone: 'warn',
    title: 'Fake Offers & Job Traps',
    body: 'Spots lottery claims and daily-pay Telegram tasks asking for prepaid deposits.',
    route: '/app/scanner',
  },
  {
    id: 'surf-email',
    tone: 'high',
    title: 'Suspicious Emails',
    body: 'Checks urgent password resets, attachment lures, and spoofed support domains.',
    route: '/app/scanner',
  },
  {
    id: 'surf-se',
    tone: 'warn',
    title: 'Social Engineering',
    body: 'Breaks down digital arrest calls, secrecy demands, and family emergency pretexts.',
    route: '/app/social-engineering',
  },
  {
    id: 'surf-drill',
    tone: 'safe',
    title: 'Prevention & Drill',
    body: 'Practice spotting real vs. fraudulent messages and keep 1930 one tap away.',
    route: '/app/prevention',
  },
];
