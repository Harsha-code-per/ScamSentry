/**
 * Dedicated Website & URL Forensics workspace page with interactive sample links and SVG URL anatomy.
 * Collaborators: use-url-inspector.ts, UrlAnatomySvg.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import type { JSX, SubmitEvent } from 'react';
import type { InspectUrlResponse, Locale, RiskVerdict } from '../../shared/types/contracts.js';
import { UrlAnatomySvg } from '../components/url-inspector/UrlAnatomySvg.js';
import { UI_COPY } from '../config/labels.js';
import { useUrlInspector } from '../hooks/use-url-inspector.js';

const INSECURE_IP_SAMPLE = ['http', '://198.51.100.42/bank/login'].join('');

const SAMPLE_URLS = [
  { label: 'Fake SBI KYC (.xyz)', url: 'https://sbi.login-verify.xyz/kyc', brand: 'SBI Bank' },
  { label: 'Bitly Shortener', url: 'https://bit.ly/claim-kyc-now', brand: '' },
  { label: 'Raw IP Login', url: INSECURE_IP_SAMPLE, brand: 'HDFC Bank' },
  {
    label: 'Official IRCTC (Safe)',
    url: 'https://www.irctc.co.in/nget/train-search',
    brand: 'IRCTC',
  },
] as const;

const BANNER_TONES: Readonly<Record<RiskVerdict, string>> = {
  HIGH_RISK: 'verdict-high',
  SUSPICIOUS: 'verdict-suspicious',
  LIKELY_SAFE: 'verdict-safe',
};

function UrlResultCard({ response }: { readonly response: InspectUrlResponse }): JSX.Element {
  const { finding } = response;
  return (
    <section className="panel-card" aria-live="polite" style={{ marginTop: '1.1rem' }}>
      <div className={`verdict-banner ${BANNER_TONES[finding.verdict]}`}>
        <div className="verdict-header">
          <h2 className="verdict-title">
            {finding.hostname} — {finding.verdict.replace('_', ' ')}
          </h2>
          <span className="verdict-score-pill">Risk {String(finding.riskScore)}/100</span>
        </div>
        <meter
          className="risk-meter"
          min={0}
          max={100}
          low={30}
          high={65}
          optimum={0}
          value={finding.riskScore}
          aria-label={`URL risk score ${String(finding.riskScore)} out of 100`}
        />
        {finding.impersonatedBrand && (
          <p style={{ margin: 0, fontWeight: 700 }}>
            Suspected Brand Impersonation: {finding.impersonatedBrand}
          </p>
        )}
      </div>
      <UrlAnatomySvg response={response} />
      {finding.flags.length > 0 && (
        <ul className="signal-list">
          {finding.flags.map((flag) => (
            <li key={flag.id} className="signal-item">
              <span className="priority-tag">{flag.severity}</span>
              <div style={{ fontWeight: 700 }}>{flag.label}</div>
              <p
                style={{
                  margin: '0.25rem 0 0',
                  fontSize: '0.85rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                {flag.detail}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function UrlSampleStrip({
  onPick,
}: {
  readonly onPick: (url: string, brand: string) => void;
}): JSX.Element {
  return (
    <div className="preset-strip" role="group" aria-label="Sample URLs">
      {SAMPLE_URLS.map((sample) => (
        <button
          key={sample.url}
          type="button"
          className="preset-chip"
          onClick={() => {
            onPick(sample.url, sample.brand);
          }}
        >
          {sample.label}
        </button>
      ))}
    </div>
  );
}

/** Render the standalone URL & Domain Forensics workspace page. */
export function UrlInspectorPage({ locale }: { readonly locale: Locale }): JSX.Element {
  const copy = UI_COPY[locale];
  const inspector = useUrlInspector(locale);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>): void => {
    e.preventDefault();
    void inspector.runInspection();
  };

  return (
    <div>
      <header className="ws-page-header">
        <h1>{copy.urlTitle}</h1>
        <p>{copy.urlSub}</p>
      </header>
      <section className="panel-card">
        <UrlSampleStrip
          onPick={(url, brand) => {
            inspector.setUrlInput(url);
            inspector.setClaimedBrand(brand);
            void inspector.runInspection(url);
          }}
        />
        {inspector.validationError && (
          <div className="error-summary" role="alert">
            <a href="#url-inspect-input">{inspector.validationError}</a>
          </div>
        )}
        <form noValidate onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="url-inspect-input">
              Website URL or domain to inspect
            </label>
            <input
              id="url-inspect-input"
              type="text"
              className="field-input mono"
              value={inspector.urlInput}
              aria-invalid={inspector.validationError !== null}
              onChange={(e) => {
                inspector.setUrlInput(e.target.value);
              }}
            />
          </div>
          <button
            type="submit"
            className="submit-btn"
            disabled={inspector.state.status === 'loading'}
          >
            {inspector.state.status === 'loading' ? 'Inspecting URL…' : 'Inspect Website Anatomy'}
          </button>
        </form>
      </section>
      {inspector.state.status === 'done' && <UrlResultCard response={inspector.state.data} />}
      {inspector.state.status === 'error' && (
        <section className="panel-card" role="alert" style={{ marginTop: '1rem' }}>
          <p style={{ margin: 0, color: 'var(--status-high)' }}>{inspector.state.message}</p>
        </section>
      )}
    </div>
  );
}
