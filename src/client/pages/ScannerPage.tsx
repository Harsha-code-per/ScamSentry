/**
 * Main Threat Scanner workspace page pairing the contextual input form with the result-first verdict panel.
 * Collaborators: ThreatInputPanel.tsx, ThreatVerdictPanel.tsx, use-threat-scanner.ts
 * Governs: PROBLEM_ALIGNMENT.md › Detect, Explain & Prevent
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { ThreatInputPanel } from '../components/scanner/ThreatInputPanel.js';
import { ThreatVerdictPanel } from '../components/scanner/ThreatVerdictPanel.js';
import { UI_COPY } from '../config/labels.js';
import { useThreatScanner } from '../hooks/use-threat-scanner.js';

/** Render the Threat Scanner & Forensic Verdict page. */
export function ScannerPage({ locale }: { readonly locale: Locale }): JSX.Element {
  const copy = UI_COPY[locale];
  const scanner = useThreatScanner(locale);

  return (
    <div>
      <header className="ws-page-header">
        <h1>{copy.scannerTitle}</h1>
        <p>{copy.scannerSub}</p>
      </header>
      <div className="workbench-grid">
        <ThreatInputPanel
          locale={locale}
          form={scanner.form}
          validationError={scanner.validationError}
          isLoading={scanner.resultState.status === 'loading'}
          onFieldChange={scanner.updateField}
          onApplyPreset={scanner.applyPreset}
          onSubmit={() => {
            void scanner.submitAnalysis();
          }}
        />
        <ThreatVerdictPanel locale={locale} state={scanner.resultState} />
      </div>
    </div>
  );
}
