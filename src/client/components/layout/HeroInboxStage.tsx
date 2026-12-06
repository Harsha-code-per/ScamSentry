/**
 * Cinematic Hero Visual ("The Intercepted Inbox") illustrating messages paused and stamped before clicking.
 * Uses a single role="img" container with inner copy hidden from screen readers and overflow contained.
 * Collaborators: src/client/pages/LandingPage.tsx, src/client/styles/landing.css
 * Governs: ACCESSIBILITY.md › Accessible Animation & Reduced Motion
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';

interface StageMessage {
  readonly id: string;
  readonly sender: string;
  readonly channel: string;
  readonly body: string;
  readonly stamp: string;
  readonly tone: 'high' | 'warn' | 'safe';
}

const STAGE_EN: readonly StageMessage[] = [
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

const STAGE_HI: readonly StageMessage[] = [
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

/** Render the animated Intercepted Inbox hero inspection stage. */
export function HeroInboxStage({ locale }: { readonly locale: Locale }): JSX.Element {
  const items = locale === 'hi' ? STAGE_HI : STAGE_EN;
  const ariaSummary =
    locale === 'hi'
      ? 'इनबॉक्स में आने वाले संदेशों की लाइव जांच: नकली KYC और फर्जी नौकरी संदेशों पर चेतावनी मुहर लगती है जबकि असली IRCTC सूचना सुरक्षित रहती है।'
      : 'Animated forensic inbox showing a phishing KYC link stamped high risk, a prepaid job offer stamped as a trap, and a genuine IRCTC booking stamped verified safe.';

  return (
    <div className="inbox-stage" role="img" aria-label={ariaSummary}>
      <div aria-hidden="true">
        <div className="inbox-stage-header">
          <span>{locale === 'hi' ? 'फॉरेंसिक इनबॉक्स इंटरसेप्ट' : 'FORENSIC INBOX INTERCEPT'}</span>
          <span className="mono">{locale === 'hi' ? 'रुकें • जांचें' : 'HOLD & INSPECT'}</span>
        </div>
        <div className="inbox-scan-beam" />
        <div className="inbox-cards">
          {items.map((item) => (
            <div key={item.id} className="inbox-card">
              <div className="inbox-card-meta">
                <span className="mono">{item.sender}</span>
                <span>{item.channel}</span>
              </div>
              <p className="inbox-card-text">{item.body}</p>
              <span className={`inbox-stamp inbox-stamp-${item.tone}`}>{item.stamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
