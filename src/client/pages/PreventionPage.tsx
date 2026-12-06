/**
 * Prevention Playbook page loading interactive bilingual drills and displaying official cyber helplines.
 * Collaborators: ScamDrillDeck.tsx, api-client.ts
 * Governs: PROBLEM_ALIGNMENT.md › Empower & Prevent
 */
import { useEffect, useState, type JSX } from 'react';
import type { DrillScenario, Locale, TelemetrySummary } from '../../shared/types/contracts.js';
import { ScamDrillDeck } from '../components/prevention/ScamDrillDeck.js';
import { UI_COPY } from '../config/labels.js';
import { fetchDrillsApi, fetchTelemetryApi } from '../lib/api-client.js';

function usePreventionData(locale: Locale) {
  const [drills, setDrills] = useState<readonly DrillScenario[]>([]);
  const [telemetry, setTelemetry] = useState<TelemetrySummary | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchDrillsApi(locale), fetchTelemetryApi()])
      .then(([drillRes, telemetryRes]) => {
        if (!active) return;
        setDrills(drillRes.drills);
        setTelemetry(telemetryRes);
        setErrorText(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorText(err instanceof Error ? err.message : 'Unable to load drills.');
        }
      });
    return () => {
      active = false;
    };
  }, [locale]);

  return { drills, telemetry, errorText };
}

function TelemetryCounterCard({
  telemetry,
  locale,
}: {
  readonly telemetry: TelemetrySummary;
  readonly locale: Locale;
}): JSX.Element {
  const title =
    locale === 'hi'
      ? 'सत्र सामुदायिक सुरक्षा काउंटर (गोपनीय):'
      : 'Session Community Shield Counter (Anonymous):';
  const summary =
    locale === 'hi'
      ? `${String(telemetry.totalScans)} कुल जांच • ${String(telemetry.highRiskCount)} उच्च-जोखिम स्कैम पकड़े गए`
      : `${String(telemetry.totalScans)} total checks • ${String(telemetry.highRiskCount)} high-risk scams flagged`;

  return (
    <div className="panel-card" style={{ marginBottom: '1rem' }}>
      <strong>{title}</strong> <span>{summary}</span>
    </div>
  );
}

/** Render the Prevention Playbook, Live Helplines, and Spot-the-Scam Drill page. */
export function PreventionPage({ locale }: { readonly locale: Locale }): JSX.Element {
  const copy = UI_COPY[locale];
  const { drills, telemetry, errorText } = usePreventionData(locale);

  return (
    <div>
      <header className="ws-page-header">
        <h1>{copy.drillTitle}</h1>
        <p>{copy.drillSub}</p>
      </header>
      <div className="helpline-banner" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.15rem' }}>{copy.emergencyHeading}</h2>
          <p>{copy.emergencyBody}</p>
        </div>
        <a href="tel:1930" className="helpline-cta">
          {copy.emergencyCta}
        </a>
      </div>
      {telemetry && <TelemetryCounterCard telemetry={telemetry} locale={locale} />}
      {errorText ? (
        <div className="panel-card" role="alert">
          <p style={{ margin: 0, color: 'var(--status-high)' }}>{errorText}</p>
        </div>
      ) : (
        <ScamDrillDeck drills={drills} locale={locale} />
      )}
    </div>
  );
}
