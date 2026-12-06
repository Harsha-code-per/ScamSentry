/**
 * Cinematic Landing Page with asymmetrical full-viewport hero, swirling particle canvas,
 * clean editorial navbar, and scroll story sections.
 * Collaborators: HeroParticleCanvas.tsx, BrandLogo.tsx, LandingBands.tsx
 * Governs: ACCESSIBILITY.md › Landmarks, PROBLEM_ALIGNMENT.md › Core Story
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { BrandLogo } from '../components/layout/BrandLogo.js';
import { HeroParticleCanvas } from '../components/layout/HeroParticleCanvas.js';
import { LandingBands } from '../components/layout/LandingBands.js';
import { UI_COPY } from '../config/labels.js';
import type { AppRoute } from '../types/ui-state.js';

/** Props for LandingPage view. */
export interface LandingPageProps {
  readonly locale: Locale;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}

function LandingHeader({ locale, onToggleLocale, onNavigate }: LandingPageProps): JSX.Element {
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
      <nav className="landing-nav-links" aria-label="Landing sections">
        <a href="#how-it-works" className="landing-text-link">
          {locale === 'hi' ? 'यह कैसे काम करता है' : 'How it works'}
        </a>
        <a href="#surfaces" className="landing-text-link">
          {locale === 'hi' ? 'सुरक्षा दायरा' : 'What it catches'}
        </a>
        <a href="#helpline" className="landing-text-link">
          {locale === 'hi' ? '1930 हेल्पलाइन' : 'Helpline'}
        </a>
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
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
          {locale === 'hi' ? 'स्कैनर खोलें' : 'Open Shield'}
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
        <section className="landing-hero-stage" aria-labelledby="landing-h1">
          <HeroParticleCanvas />
          <div className="landing-container">
            <div className="landing-hero-content">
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
            </div>
          </div>
        </section>

        <LandingBands locale={props.locale} onNavigate={props.onNavigate} />
      </main>
      <footer className="landing-footer landing-container">
        <span>{copy.privacyGuarantee}</span>
        <span>India Cyber Crime Helpline: 1930 · cybercrime.gov.in · sancharsaathi.gov.in</span>
      </footer>
    </div>
  );
}
