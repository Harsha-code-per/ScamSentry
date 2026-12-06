/**
 * Interactive bilingual "Spot the Scam" drill deck helping citizens build recognition instincts.
 * Tracks session score and explains the exact red flag or safety proof for each card.
 * Collaborators: src/client/pages/PreventionPage.tsx, src/shared/types/contracts.ts
 * Governs: PROBLEM_ALIGNMENT.md › Empower & Prevent
 */
import { useState, type JSX } from 'react';
import type { DrillScenario, Locale } from '../../../shared/types/contracts.js';

function resolveFeedbackHeading(isCorrect: boolean, locale: Locale): string {
  if (locale === 'hi') {
    return isCorrect ? 'सही पहचान!' : 'ध्यान दें:';
  }
  return isCorrect ? 'Correct call!' : 'Watch closely:';
}

function DrillFeedbackBox({
  drill,
  isCorrect,
  locale,
}: {
  readonly drill: DrillScenario;
  readonly isCorrect: boolean;
  readonly locale: Locale;
}): JSX.Element {
  return (
    <div
      role="status"
      style={{
        marginTop: '0.8rem',
        padding: '0.75rem',
        borderRadius: '8px',
        background: isCorrect ? 'var(--status-safe-bg)' : 'var(--status-high-bg)',
        border: `1px solid ${isCorrect ? 'var(--status-safe-border)' : 'var(--status-high-border)'}`,
      }}
    >
      <strong>{resolveFeedbackHeading(isCorrect, locale)}</strong> <span>{drill.keyRedFlag}</span>
      <p style={{ margin: '0.3rem 0 0', fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
        {drill.explanation}
      </p>
    </div>
  );
}

function DrillCard({
  drill,
  locale,
  userPick,
  onPick,
}: {
  readonly drill: DrillScenario;
  readonly locale: Locale;
  readonly userPick: boolean | undefined;
  readonly onPick: (pick: boolean) => void;
}): JSX.Element {
  const answered = userPick !== undefined;
  return (
    <article className="panel-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '0.5rem',
          marginBottom: '0.4rem',
        }}
      >
        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
          {drill.sender}
        </span>
        <span className="priority-tag">{drill.channel.replace('_', ' ')}</span>
      </div>
      <p style={{ margin: '0 0 0.85rem', fontWeight: 500 }}>{drill.prompt}</p>
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="landing-secondary-btn"
          aria-pressed={userPick === true}
          onClick={() => {
            onPick(true);
          }}
        >
          {locale === 'hi' ? 'यह स्कैम है' : 'Flag as Scam'}
        </button>
        <button
          type="button"
          className="landing-secondary-btn"
          aria-pressed={userPick === false}
          onClick={() => {
            onPick(false);
          }}
        >
          {locale === 'hi' ? 'यह सुरक्षित है' : 'Mark as Safe'}
        </button>
      </div>
      {answered && (
        <DrillFeedbackBox drill={drill} isCorrect={userPick === drill.isScam} locale={locale} />
      )}
    </article>
  );
}

/** Render the interactive scam-spotting drill cards. */
export function ScamDrillDeck({
  drills,
  locale,
}: {
  readonly drills: readonly DrillScenario[];
  readonly locale: Locale;
}): JSX.Element {
  const [answers, setAnswers] = useState<Readonly<Record<string, boolean>>>({});
  const answeredCount = Object.keys(answers).length;
  const correctCount = drills.filter((item) => answers[item.id] === item.isScam).length;

  return (
    <div>
      <div className="panel-card" style={{ marginBottom: '1rem' }} role="status" aria-live="polite">
        <strong>
          {locale === 'hi'
            ? `अभ्यास स्कोर: ${String(correctCount)} / ${String(drills.length)} सही`
            : `Drill Score: ${String(correctCount)} / ${String(drills.length)} correct`}
        </strong>
        <span style={{ marginLeft: '0.75rem', color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
          {locale === 'hi'
            ? `(${String(answeredCount)} में से उत्तर दिए गए)`
            : `(${String(answeredCount)} of ${String(drills.length)} answered)`}
        </span>
      </div>

      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {drills.map((drill) => (
          <DrillCard
            key={drill.id}
            drill={drill}
            locale={locale}
            userPick={answers[drill.id]}
            onPick={(pick) => {
              setAnswers((prev) => ({ ...prev, [drill.id]: pick }));
            }}
          />
        ))}
      </div>
    </div>
  );
}
