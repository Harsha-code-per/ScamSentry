/**
 * Scroll-story editorial sections for the Landing Page: 3-step pipeline, 5 threat surfaces, and 1930 banner.
 * Collaborators: src/client/pages/LandingPage.tsx, src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Solution Overview
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import type { AppRoute } from '../../types/ui-state.js';

const THREAT_SURFACES = [
  {
    id: 'surf-sms',
    title: 'Phishing SMS & WhatsApp',
    body: 'Flags fake KYC deadlines, electricity disconnect scares, and shortened links before you tap.',
    route: '/app/scanner' as AppRoute,
  },
  {
    id: 'surf-url',
    title: 'Fraudulent Websites',
    body: 'Exposes brand lookalikes, hidden subdomains, raw IP hosts, and high-abuse TLDs.',
    route: '/app/url-inspector' as AppRoute,
  },
  {
    id: 'surf-offer',
    title: 'Fake Offers & Job Traps',
    body: 'Catches unsolicited prize claims and "daily income" prepaid Telegram task schemes.',
    route: '/app/scanner' as AppRoute,
  },
  {
    id: 'surf-email',
    title: 'Suspicious Emails',
    body: 'Inspects invoice lures, password-reset warnings, and spoofed support sender domains.',
    route: '/app/scanner' as AppRoute,
  },
  {
    id: 'surf-se',
    title: 'Social Engineering',
    body: 'Breaks down digital arrest calls, secrecy demands, and family emergency UPI pretexts.',
    route: '/app/social-engineering' as AppRoute,
  },
] as const;

function PipelineSection(): JSX.Element {
  return (
    <section className="landing-section landing-container" aria-labelledby="how-decides-heading">
      <h2 id="how-decides-heading">How ScamSentry decides in three transparent layers</h2>
      <p className="landing-section-sub">
        Deterministic forensics compute the risk score first; Gemini AI adds calm explanation; your
        exposure context orders the rescue steps.
      </p>
      <div className="pipeline-grid">
        <article className="story-card">
          <span className="story-step-num">1</span>
          <h3>Deterministic Forensic Rules</h3>
          <p>
            Inspects domain lookalikes, OTP/PIN demands, UPI QR collect traps, and coercion markers
            with 100% reproducible scoring.
          </p>
        </article>
        <article className="story-card">
          <span className="story-step-num">2</span>
          <h3>Grounded Gemini AI Explanation</h3>
          <p>
            Explains why a message is risky in plain English or Hindi while quoting only verbatim
            phrases present in your input.
          </p>
        </article>
        <article className="story-card">
          <span className="story-step-num">3</span>
          <h3>Context-Tailored Prevention</h3>
          <p>
            Adapts steps based on whether you have not clicked, opened a link, shared an OTP, or
            already sent money via UPI.
          </p>
        </article>
      </div>
    </section>
  );
}

/** Render scroll-revealed story bands below the 100dvh landing hero. */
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
      <PipelineSection />
      <section className="landing-section landing-container" aria-labelledby="surfaces-heading">
        <h2 id="surfaces-heading">Five digital scam surfaces covered</h2>
        <p className="landing-section-sub">
          Jump straight into any workspace module or practice spotting traps before they reach your
          family.
        </p>
        <div className="surface-grid">
          {THREAT_SURFACES.map((item) => (
            <article key={item.id} className="story-card">
              <h3>{item.title}</h3>
              <p style={{ marginBottom: '0.75rem' }}>{item.body}</p>
              <a
                href={item.route}
                style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--brand-indigo)' }}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                }}
              >
                Open module →
              </a>
            </article>
          ))}
        </div>
      </section>
      <section className="landing-section landing-container" aria-label="Emergency helpline">
        <div className="helpline-banner">
          <div>
            <h2>{copy.emergencyHeading}</h2>
            <p>{copy.emergencyBody}</p>
          </div>
          <a href="tel:1930" className="helpline-cta">
            {copy.emergencyCta}
          </a>
        </div>
      </section>
    </>
  );
}
