/**
 * Curated bilingual message cards displayed in the Hero Intercepted Inbox stage.
 * Collaborators: src/client/components/layout/HeroInboxStage.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Core Story
 */

/** Single preview message shown in the hero forensic theater. */
export interface StageMessage {
  readonly id: string;
  readonly sender: string;
  readonly channel: string;
  readonly body: string;
  readonly stamp: string;
  readonly tone: 'high' | 'warn' | 'safe';
}

/** English hero stage sample cards. */
export const STAGE_EN: readonly StageMessage[] = [
  {
    id: 'stage-kyc',
    sender: '+91-98201-44910',
    channel: 'SMS Phishing',
    body: 'URGENT: Your bank KYC expires tonight. Tap http://sbi-kyc-verify.xyz within 2 hours.',
    stamp: 'PHISHING DETECTED • 86/100',
    tone: 'high',
  },
  {
    id: 'stage-offer',
    sender: 'Telegram Recruiter',
    channel: 'Fake Offer',
    body: 'Earn ₹3,500 daily liking videos! Deposit ₹990 registration fee to unlock VIP tasks.',
    stamp: 'PREPAID JOB TRAP • 74/100',
    tone: 'warn',
  },
  {
    id: 'stage-irctc',
    sender: 'VM-IRCTCi',
    channel: 'Verified Notice',
    body: 'PNR 4829104521 confirmed. View ticket inside the official IRCTC app or irctc.co.in.',
    stamp: 'VERIFIED SAFE • 0/100',
    tone: 'safe',
  },
];

/** Hindi hero stage sample cards. */
export const STAGE_HI: readonly StageMessage[] = [
  {
    id: 'stage-kyc',
    sender: '+91-98201-44910',
    channel: 'SMS फ़िशिंग',
    body: 'तुरंत अपडेट करें: आपका KYC आज समाप्त हो रहा है। http://sbi-kyc-verify.xyz खोलें।',
    stamp: 'फ़िशिंग पकड़ी गई • 86/100',
    tone: 'high',
  },
  {
    id: 'stage-offer',
    sender: 'Telegram HR',
    channel: 'नकली ऑफर',
    body: 'रोज़ ₹3,500 कमाएं! टास्क शुरू करने के लिए पहले ₹990 शुल्क जमा करें।',
    stamp: 'नकली नौकरी जाल • 74/100',
    tone: 'warn',
  },
  {
    id: 'stage-irctc',
    sender: 'VM-IRCTCi',
    channel: 'सुरक्षित सूचना',
    body: 'PNR 4829104521 कन्फर्म है। आधिकारिक IRCTC ऐप या irctc.co.in पर देखें।',
    stamp: 'सत्यापित सुरक्षित • 0/100',
    tone: 'safe',
  },
];
