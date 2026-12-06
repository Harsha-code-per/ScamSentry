/**
 * Editorial scroll-story bands for the Landing Page: frosted glass dossier slab,
 * scene-by-scene timeline, five threat surfaces, and closing helpline CTA.
 * Collaborators: src/client/pages/LandingPage.tsx, src/client/config/landing-story.ts
 * Governs: PROBLEM_ALIGNMENT.md › Solution Overview
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { SCENES, SURFACES } from '../../config/landing-story.js';
import type { AppRoute } from '../../types/ui-state.js';

function FrostedDossierBand(): JSX.Element {
  return (
    <section className="narrative-band landing-container" aria-label="How messages are inspected">
      <p className="narrative-statement">
        Every day, urgent links, fake job offers, and spoofed bank alerts arrive{' '}
        <span>looking identical to real ones.</span> ScamSentry freezes each message before a single
        tap.
      </p>
      <div className="glass-dossier-stack" aria-hidden="true">
        <div className="glass-slab-back" />
        <div className="glass-slab">
          <div className="glass-slab-top">
            <span>ScamSentry Dossier</span>
            <span className="mono">MSG/2026/0841</span>
          </div>
          <h2 className="glass-slab-title">KYC Phishing</h2>
          <p className="glass-slab-sub">Sender: +91-98201-44910</p>
          <div className="glass-ledger">
            <div className="glass-ledger-row">
              <span>Lookalike domain</span>
              <strong>sbi-kyc-verify.xyz</strong>
            </div>
            <div className="glass-ledger-row">
              <span>Coercion window</span>
              <strong>within 2 hours</strong>
            </div>
            <div className="glass-ledger-row">
              <span>Credential demand</span>
              <strong>Share OTP</strong>
            </div>
          </div>
          <div className="glass-verdict-row">
            <span className="glass-score">86 / 100</span>
            <span className="glass-seal">Scam flagged</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineBand(): JSX.Element {
  return (
    <section id="how-it-works" className="timeline-band landing-container">
      <h2 className="band-heading">One suspicious message, scene by scene.</h2>
      <p className="band-sub">
        From the moment you paste an SMS, email, or link, four deterministic layers isolate the trap
        and build your recovery checklist.
      </p>
      <div className="timeline-track mono">
        <span>0.1s · URL Dissection</span>
        <span>2.0s · Actionable Guidance</span>
      </div>
      <div className="scene-grid">
        {SCENES.map((scene) => (
          <article key={scene.time} className="scene-card">
            <div>
              <div className="scene-time mono">{scene.time}</div>
              <h3>{scene.title}</h3>
              <p>{scene.body}</p>
            </div>
            <div className="scene-vignette mono">{scene.vignette}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

function SurfacesBand({
  onNavigate,
}: {
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <section id="surfaces" className="surfaces-band landing-container">
      <h2 className="band-heading">Five threat surfaces, one calm shield.</h2>
      <p className="band-sub">
        Built for everyday citizens, parents, and small teams—with offline resilience and bilingual
        clarity.
      </p>
      <div className="surface-editorial-grid">
        {SURFACES.map((item) => (
          <a
            key={item.id}
            href={item.route}
            className={`surface-editorial-card tone-${item.tone}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.route);
            }}
          >
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

/** Render editorial story sections below the full-viewport hero. */
export function LandingBands({
  locale,
  onNavigate,
}: {
  readonly locale: Locale;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <>
      <FrostedDossierBand />
      <TimelineBand />
      <SurfacesBand onNavigate={onNavigate} />
      <section id="helpline" className="closing-cta-band landing-container">
        <div className="closing-grid">
          <div>
            <h2 className="closing-headline">Check the link before your family taps it.</h2>
            <div className="landing-cta-row">
              <a
                href="/app/scanner"
                className="landing-primary-btn"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/app/scanner');
                }}
              >
                {copy.heroCta}
              </a>
              <a href="tel:1930" className="landing-secondary-btn">
                {copy.emergencyCta}
              </a>
            </div>
          </div>
          <p style={{ maxWidth: '38ch', color: 'var(--ink-secondary)', margin: 0 }}>
            {copy.emergencyBody}
          </p>
        </div>
      </section>
    </>
  );
}
