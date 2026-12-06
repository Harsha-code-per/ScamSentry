/**
 * One-tap realistic threat and safe-message presets so users and judges can test in two seconds.
 * Includes phishing SMS, fake offer, suspicious email, social engineering, and a genuine IRCTC notice.
 * Collaborators: src/client/components/scanner/ThreatInputPanel.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Instant Usability & Negative Cases
 */
import type { ThreatChannel } from '../../shared/types/contracts.js';

/** Pre-built message sample loaded into the Threat Scanner on one tap. */
export interface ThreatPreset {
  readonly id: string;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly channel: ThreatChannel;
  readonly claimedSenderOrUrl: string;
  readonly content: string;
}

/** Curated presets spanning all 5 threat types plus a genuine message baseline. */
export const THREAT_PRESETS: readonly ThreatPreset[] = [
  {
    id: 'sbi-kyc',
    labelEn: 'SBI KYC SMS',
    labelHi: 'SBI KYC SMS',
    channel: 'phishing_message',
    claimedSenderOrUrl: '+91-98201-44910',
    content:
      'Dear Customer, your SBI YONO KYC expires tonight. Update PAN within 2 hours at http://sbi-kyc-verify.xyz or account will be blocked. Share OTP to confirm.',
  },
  {
    id: 'wfh-offer',
    labelEn: 'Fake Job Offer',
    labelHi: 'नकली नौकरी',
    channel: 'fake_offer',
    claimedSenderOrUrl: 'Telegram HR Recruiter',
    content:
      'Congratulations! You are selected for a part-time job work from home. Earn Rs 3500 daily liking videos. Pay a ₹990 registration fee via UPI to start Telegram task.',
  },
  {
    id: 'paypal-email',
    labelEn: 'Suspicious Email',
    labelHi: 'संदिग्ध ईमेल',
    channel: 'suspicious_email',
    claimedSenderOrUrl: 'security@paypa1-support.tk',
    content:
      'Subject: Final warning - unauthorized login. Your account will be suspended unless you verify password and CVV at https://paypal.login-verify.tk/auth within 12 hours.',
  },
  {
    id: 'family-upi',
    labelEn: 'Family UPI Trap',
    labelHi: 'आपातकालीन UPI',
    channel: 'social_engineering',
    claimedSenderOrUrl: '+91-81002-77312',
    content:
      'Hi it is me on a new number, I lost my phone and am stuck at airport. Please keep this confidential and scan QR to receive refund or transfer urgent UPI ₹12,000.',
  },
  {
    id: 'irctc-safe',
    labelEn: 'Genuine IRCTC (Safe)',
    labelHi: 'असली IRCTC (सुरक्षित)',
    channel: 'phishing_message',
    claimedSenderOrUrl: 'VM-IRCTCi',
    content:
      'PNR 4829104521 confirmed for Train 12723 Telangana Exp on 14 Dec. View e-ticket inside the official IRCTC Rail Connect app or https://www.irctc.co.in.',
  },
];
