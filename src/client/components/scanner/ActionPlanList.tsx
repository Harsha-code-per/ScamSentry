/**
 * Ordered Context-Adapted Action Plan and Detected Forensic Signals list for ThreatVerdictPanel.
 * Collaborators: src/client/components/scanner/ThreatVerdictPanel.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Actionable Guidance & Explain Why
 */
import type { JSX } from 'react';
import type { ActionStep, Locale, ThreatSignal } from '../../../shared/types/contracts.js';

/** Render ordered preventive or recovery action steps. */
export function ActionPlanList({
  steps,
  locale,
}: {
  readonly steps: readonly ActionStep[];
  readonly locale: Locale;
}): JSX.Element {
  return (
    <div style={{ marginTop: '0.75rem' }}>
      <h3 style={{ fontSize: '0.98rem', margin: '0 0 0.25rem' }}>
        {locale === 'hi'
          ? 'आपके लिए अगले सुरक्षित कदम'
          : 'Ordered Next Steps (Adapted to Your Context)'}
      </h3>
      <ol className="action-list">
        {steps.map((step) => (
          <li key={step.id} className="action-item">
            <span className="priority-tag">{step.priority}</span>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{step.title}</div>
            <p style={{ margin: '0.25rem 0', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {step.detail}
            </p>
            {step.officialLinkHref && step.officialLinkLabel && (
              <a
                href={step.officialLinkHref}
                target={step.officialLinkHref.startsWith('http') ? '_blank' : undefined}
                rel={step.officialLinkHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--brand-indigo)' }}
              >
                {step.officialLinkLabel}
              </a>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Render list of deterministic forensic red-flag signals with verbatim quoted evidence. */
export function ForensicSignalsList({
  signals,
  locale,
}: {
  readonly signals: readonly ThreatSignal[];
  readonly locale: Locale;
}): JSX.Element | null {
  if (signals.length === 0) {
    return null;
  }
  return (
    <div style={{ marginTop: '1rem' }}>
      <h3 style={{ fontSize: '0.96rem', margin: '0 0 0.25rem' }}>
        {locale === 'hi' ? 'पहचाने गए खतरे के संकेत' : 'Detected Forensic Red Flags'}
      </h3>
      <ul className="signal-list">
        {signals.map((signal) => (
          <li key={signal.id} className="signal-item">
            <span className="priority-tag">
              {signal.severity} • +{String(signal.weight)}
            </span>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{signal.title}</div>
            <p style={{ margin: '0.2rem 0', fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
              {signal.explanation}
            </p>
            <span className="quote-chip">
              <span className="sr-only">Flagged phrase: </span>
              &ldquo;{signal.matchedQuote}&rdquo;
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
