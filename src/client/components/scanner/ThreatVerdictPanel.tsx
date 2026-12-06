/**
 * Result-first Threat Verdict panel displaying risk meter, plain-language explanation,
 * context-adapted action plan, verbatim flagged quotes, and psychological tactic telemetry.
 * Moves focus to the verdict heading when new analysis results arrive.
 * Collaborators: ActionPlanList.tsx, src/client/pages/ScannerPage.tsx
 * Governs: ACCESSIBILITY.md › Focus Management & Non-Color Indicators
 */
import { useEffect, useRef, useState, type JSX, type RefObject } from 'react';
import type {
  AnalyzeThreatResponse,
  Locale,
  RiskVerdict,
} from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import type { AsyncState } from '../../types/ui-state.js';
import { ActionPlanList, ForensicSignalsList } from './ActionPlanList.js';

const VERDICT_CLASS: Readonly<Record<RiskVerdict, string>> = {
  HIGH_RISK: 'verdict-high',
  SUSPICIOUS: 'verdict-suspicious',
  LIKELY_SAFE: 'verdict-safe',
};

function verdictLabel(verdict: RiskVerdict, locale: Locale): string {
  if (locale === 'hi') {
    if (verdict === 'HIGH_RISK') return 'उच्च जोखिम: संभावित धोखाधड़ी';
    if (verdict === 'SUSPICIOUS') return 'संदिग्ध: पुष्टि किए बिना आगे न बढ़ें';
    return 'कम जोखिम: सामान्य प्रतीत होता है';
  }
  if (verdict === 'HIGH_RISK') return 'HIGH RISK: Likely Digital Scam';
  if (verdict === 'SUSPICIOUS') return 'SUSPICIOUS: Verify Independently First';
  return 'LOW RISK: Appears Safe';
}

function TacticBarsSvg({ data }: { readonly data: AnalyzeThreatResponse }): JSX.Element {
  return (
    <div style={{ marginTop: '1.1rem' }}>
      <h3 style={{ fontSize: '0.96rem', margin: '0 0 0.5rem' }}>Manipulation Tactic Profile</h3>
      <svg
        viewBox="0 0 420 156"
        width="100%"
        role="img"
        aria-label="Bar chart showing psychological manipulation tactic scores"
      >
        {data.tacticBreakdown.map((item, idx) => {
          const y = 10 + idx * 24;
          const barWidth = Math.max(4, Math.round((item.score / 100) * 230));
          return (
            <g key={item.tactic}>
              <text x="0" y={y + 13} fontSize="11" fill="#43534d">
                {item.tactic.replace('_', ' ')}
              </text>
              <rect x="135" y={y + 2} width="230" height="12" rx="6" fill="#f3f2eb" />
              <rect
                x="135"
                y={y + 2}
                width={barWidth}
                height="12"
                rx="6"
                fill={item.active ? '#b91c1c' : '#9ca3af'}
              />
              <text x="374" y={y + 12} fontSize="11" fill="#0c201b" fontWeight="700">
                {String(item.score)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function VerdictSummaryCard({
  data,
  locale,
  headingRef,
}: {
  readonly data: AnalyzeThreatResponse;
  readonly locale: Locale;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}): JSX.Element {
  return (
    <div className={`verdict-banner ${VERDICT_CLASS[data.verdict]}`}>
      <div className="verdict-header">
        <h2 ref={headingRef} tabIndex={-1} className="verdict-title">
          {verdictLabel(data.verdict, locale)}
        </h2>
        <span className="verdict-score-pill">Risk {String(data.riskScore)}/100</span>
      </div>
      <meter
        className="risk-meter"
        min={0}
        max={100}
        low={30}
        high={65}
        optimum={0}
        value={data.riskScore}
        aria-label={`Risk score ${String(data.riskScore)} out of 100`}
      />
      <p style={{ margin: '0 0 0.4rem', fontWeight: 700 }}>{data.explanation.headlineSummary}</p>
      <p style={{ margin: '0 0 0.45rem', fontSize: '0.88rem', color: '#0c201b' }}>
        {data.explanation.plainLanguageWhy}
      </p>
      <p style={{ margin: 0, fontSize: '0.76rem', color: '#43534d' }}>
        Channel: {data.detectedChannel.replace('_', ' ')} · Confidence: {data.confidenceLabel}
      </p>
    </div>
  );
}

function VerdictIdleOrError({
  locale,
  state,
}: {
  readonly locale: Locale;
  readonly state: Exclude<AsyncState<AnalyzeThreatResponse>, { readonly status: 'done' }>;
}): JSX.Element {
  const copy = UI_COPY[locale];
  if (state.status === 'loading') {
    return (
      <section className="panel-card" aria-live="polite" role="status">
        <h2 style={{ marginTop: 0 }}>{copy.analyzingBtn}</h2>
        <p style={{ color: 'var(--ink-secondary)', marginBottom: 0 }}>
          Inspecting domain lookalikes, urgency markers, and payment traps…
        </p>
      </section>
    );
  }
  if (state.status === 'error') {
    return (
      <section className="panel-card" role="alert">
        <h2 style={{ marginTop: 0, color: 'var(--status-high)' }}>Analysis Failed</h2>
        <p style={{ marginBottom: 0 }}>{state.message}</p>
      </section>
    );
  }
  return (
    <section className="panel-card" aria-live="polite">
      <h2 style={{ marginTop: 0 }}>
        {locale === 'hi' ? 'जांच परिणाम यहाँ दिखेंगे' : 'Inspection Results'}
      </h2>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: 0 }}>
        {locale === 'hi'
          ? 'ऊपर दिए गए किसी उदाहरण को चुनें या कोई संदेश पेस्ट करके जांच शुरू करें।'
          : 'Pick a sample message on the left or paste any SMS, email, offer, or link to inspect it.'}
      </p>
    </section>
  );
}

/** Render Threat Scanner verdict, context-tailored action steps, and evidence breakdown. */
export function ThreatVerdictPanel({
  locale,
  state,
}: {
  readonly locale: Locale;
  readonly state: AsyncState<AnalyzeThreatResponse>;
}): JSX.Element {
  const copy = UI_COPY[locale];
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    if (state.status === 'done') {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [state]);

  if (state.status !== 'done') {
    return <VerdictIdleOrError locale={locale} state={state} />;
  }
  const { data } = state;

  const handleCopyFamilyAlert = async (): Promise<void> => {
    const shareText = `[ScamSentry Alert: ${data.verdict} (${String(data.riskScore)}/100)] ${data.explanation.familyShareTip}`;
    await navigator.clipboard.writeText(shareText);
    setCopiedNotice(true);
  };

  return (
    <section className="panel-card" aria-live="polite">
      <VerdictSummaryCard data={data} locale={locale} headingRef={headingRef} />
      <ActionPlanList steps={data.actionPlan} locale={locale} />
      <div style={{ marginTop: '0.9rem' }}>
        <button
          type="button"
          className="landing-secondary-btn"
          onClick={() => {
            void handleCopyFamilyAlert();
          }}
        >
          {copy.shareFamilyBtn}
        </button>
        {copiedNotice && (
          <span
            role="status"
            style={{ marginLeft: '0.6rem', fontSize: '0.8rem', color: 'var(--status-safe)' }}
          >
            {copy.copiedAlertText}
          </span>
        )}
      </div>
      <ForensicSignalsList signals={data.signals} locale={locale} />
      <TacticBarsSvg data={data} />
    </section>
  );
}
