/**
 * Result-first Threat Verdict panel displaying risk meter, plain-language AI explanation,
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

function formatSourceBadge(data: AnalyzeThreatResponse): string {
  if (data.explanationSource !== 'gemini-ai') {
    return 'Deterministic Rules Engine';
  }
  return data.cacheHit ? `Gemini AI (${data.modelUsed}) • Cached` : `Gemini AI (${data.modelUsed})`;
}

function TacticBarsSvg({ data }: { readonly data: AnalyzeThreatResponse }): JSX.Element {
  return (
    <div style={{ marginTop: '1rem' }}>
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
              <text x="0" y={y + 13} fontSize="11" fill="#4b5563">
                {item.tactic.replace('_', ' ')}
              </text>
              <rect x="135" y={y + 2} width="230" height="12" rx="4" fill="#f1efe9" />
              <rect
                x="135"
                y={y + 2}
                width={barWidth}
                height="12"
                rx="4"
                fill={item.active ? '#b91c1c' : '#9ca3af'}
              />
              <text x="374" y={y + 12} fontSize="11" fill="#111827" fontWeight="700">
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
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.88rem', color: '#111827' }}>
        {data.explanation.plainLanguageWhy}
      </p>
      <p className="mono" style={{ margin: 0, fontSize: '0.74rem', color: '#4b5563' }}>
        Attribution: {formatSourceBadge(data)} • Channel: {data.detectedChannel.replace('_', ' ')} •
        Confidence: {data.confidenceLabel}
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
          Running URL homoglyph checks, credential heuristics, and plain-language explanation…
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
        {locale === 'hi' ? 'फोरेंसिक परिणाम यहाँ दिखेंगे' : 'Forensic Verdict Ready'}
      </h2>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: 0 }}>
        {locale === 'hi'
          ? 'ऊपर दिए गए किसी 1-टैप उदाहरण को चुनें या कोई संदेश पेस्ट करके जांच शुरू करें।'
          : 'Tap any sample preset on the left or paste a suspicious message, offer, email, or link to inspect it.'}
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
