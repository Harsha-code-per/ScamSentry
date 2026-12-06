/**
 * Cinematic Hero Visual ("The Intercepted Inbox") illustrating messages paused and stamped before clicking.
 * Uses a single role="img" container with inner copy hidden from screen readers and overflow contained.
 * Collaborators: src/client/config/hero-stage.ts, src/client/styles/landing.css
 * Governs: ACCESSIBILITY.md › Accessible Animation & Reduced Motion
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { STAGE_EN, STAGE_HI } from '../../config/hero-stage.js';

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
