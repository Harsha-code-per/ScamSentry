/**
 * Social-Engineering & Psychological Manipulation Lab explaining the 6 coercion levers and counter-scripts.
 * Collaborators: src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Explain Why & Social Engineering
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { UI_COPY } from '../config/labels.js';

interface TacticGuide {
  readonly id: string;
  readonly name: string;
  readonly lever: string;
  readonly scamLine: string;
  readonly counterScript: string;
}

const TACTIC_GUIDES: readonly TacticGuide[] = [
  {
    id: 'tactic-urgency',
    name: 'Artificial Countdown Urgency',
    lever: 'Stops rational verification by claiming hours or minutes remain.',
    scamLine: '"Your SIM / electricity / bank KYC will disconnect within 2 hours tonight."',
    counterScript:
      'Legitimate institutions give formal written notice—never a sudden 2-hour panic link.',
  },
  {
    id: 'tactic-authority',
    name: 'Authority & Police Impersonation',
    lever: 'Exploits respect and fear of law enforcement, RBI, CBI, or TRAI.',
    scamLine:
      '"Digital arrest warrant issued for customs parcel. Stay on Skype call for verification."',
    counterScript:
      'Hang up immediately. Indian police and agencies never conduct "digital arrests" over video calls.',
  },
  {
    id: 'tactic-greed',
    name: 'Guaranteed Return & Prize Lures',
    lever: 'Hooks attention with effortless daily pay or unexpected cashback.',
    scamLine: '"Earn ₹3,500 daily liking videos—pay ₹990 registration fee first."',
    counterScript: 'Never pay a fee or deposit money to unlock wages, jobs, or lottery prizes.',
  },
  {
    id: 'tactic-secrecy',
    name: 'Secrecy & Isolation Pressure',
    lever: 'Prevents victims from asking a family member before sending funds.',
    scamLine: '"Do not tell anyone at home—this RBI inquiry is confidential."',
    counterScript:
      'Whenever someone demands secrecy around money or OTPs, pause and call a trusted relative.',
  },
  {
    id: 'tactic-payment',
    name: 'UPI Collect & QR Reversal',
    lever: 'Flips the mental model of receiving vs. sending money.',
    scamLine: '"Scan this QR code and enter your UPI PIN to receive your ₹4,500 refund."',
    counterScript: 'Entering a UPI PIN only ever SENDS money out of your account—never to receive.',
  },
  {
    id: 'tactic-tech',
    name: 'Remote-Access & Spoofed Links',
    lever: 'Bypasses OTPs by taking screen control or mimicking login pages.',
    scamLine: '"Install AnyDesk QuickSupport so our agent can finish your refund."',
    counterScript:
      'Never install screen-sharing apps for customer support or bank representatives.',
  },
];

/** Render the Social-Engineering & Manipulation Lab workspace page. */
export function SocialEngineeringPage({ locale }: { readonly locale: Locale }): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <div>
      <header className="ws-page-header">
        <h1>{copy.tacticsTitle}</h1>
        <p>{copy.tacticsSub}</p>
      </header>
      <div className="surface-grid">
        {TACTIC_GUIDES.map((guide) => (
          <article key={guide.id} className="panel-card">
            <span className="priority-tag">{guide.id.replace('tactic-', '')}</span>
            <h2 style={{ fontSize: '1.05rem', margin: '0.25rem 0 0.4rem' }}>{guide.name}</h2>
            <p style={{ margin: '0 0 0.6rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              {guide.lever}
            </p>
            <p className="quote-chip" style={{ display: 'block', marginBottom: '0.6rem' }}>
              {guide.scamLine}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--status-safe)',
              }}
            >
              Counter-check: {guide.counterScript}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
