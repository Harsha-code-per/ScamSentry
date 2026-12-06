/**
 * Cinematic 100dvh Landing Page telling the story of ScamSentry ("Pause before you tap").
 * Features the animated Intercepted Inbox stage, 3-step decision pipeline, 5 threat surfaces, and 1930 banner.
 * Collaborators: HeroInboxStage.tsx, BrandLogo.tsx, LandingBands.tsx
 * Governs: ACCESSIBILITY.md › Landmarks, PROBLEM_ALIGNMENT.md › Core Story
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { BrandLogo } from '../components/layout/BrandLogo.js';
import { HeroInboxStage } from '../components/layout/HeroInboxStage.js';
import { LandingBands } from '../components/layout/LandingBands.js';
import { UI_COPY } from '../config/labels.js';
import type { AppRoute } from '../types/ui-state.js';

/** Props for LandingPage view. */
export interface LandingPageProps {
  readonly locale: Locale;
  readonly statusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}

function LandingHeader({
  locale,
  statusText,
  onToggleLocale,
  onNavigate,
}: LandingPageProps): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <header className="landing-topbar landing-container">
      <a
        href="/"
        className="landing-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
      >
        <BrandLogo size={30} />
        <span>{copy.brandTitle}</span>
      </a>
      <div className="landing-top-actions">
        <span className="landing-status-chip" role="status" aria-live="polite">
          <span className="status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </span>
        <button
          type="button"
          className="landing-lang-btn"
          lang={locale === 'en' ? 'hi' : 'en'}
          aria-label={copy.switchLanguageLabel}
          onClick={onToggleLocale}
        >
          {copy.switchLanguageCompact}
        </button>
        <a
          href="/app/scanner"
          className="landing-nav-cta"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/app/scanner');
          }}
        >
          {copy.heroCta}
        </a>
      </div>
    </header>
  );
}

/** Render the cinematic ScamSentry landing page. */
export function LandingPage(props: LandingPageProps): JSX.Element {
  const copy = UI_COPY[props.locale];
  return (
    <div className="landing-page">
      <a className="skip-link" href="#landing-main">
        {copy.skipToMain}
      </a>
      <LandingHeader {...props} />
      <main id="landing-main" tabIndex={-1}>
        <section className="landing-hero landing-container" aria-labelledby="landing-h1">
          <div>
            <span className="landing-eyebrow">{copy.heroEyebrow}</span>
            <h1 id="landing-h1">{copy.heroHeadline}</h1>
            <p className="landing-lead">{copy.heroSubhead}</p>
            <div className="landing-cta-row">
              <a
                href="/app/scanner"
                className="landing-primary-btn"
                onClick={(e) => {
                  e.preventDefault();
                  props.onNavigate('/app/scanner');
                }}
              >
                {copy.heroCta}
              </a>
              <a
                href="/app/url-inspector"
                className="landing-secondary-btn"
                onClick={(e) => {
                  e.preventDefault();
                  props.onNavigate('/app/url-inspector');
                }}
              >
                {copy.heroSecondaryCta}
              </a>
            </div>
            <ul className="landing-trust-strip">
              <li>Zero personal text stored</li>
              <li>Works offline with rules fallback</li>
              <li>English &amp; हिन्दी support</li>
            </ul>
          </div>
          <HeroInboxStage locale={props.locale} />
        </section>

        <LandingBands locale={props.locale} onNavigate={props.onNavigate} />
      </main>
      <footer className="landing-footer landing-container">
        <span>{copy.privacyGuarantee}</span>
        <span>Official India Reporting: 1930 • cybercrime.gov.in • sancharsaathi.gov.in</span>
      </footer>
    </div>
  );
}
