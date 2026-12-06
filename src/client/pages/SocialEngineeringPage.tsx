/**
 * Social-Engineering & Psychological Manipulation Lab explaining the 6 coercion levers and counter-scripts.
 * Collaborators: src/client/config/labels.ts, src/client/config/tactics.ts
 * Governs: PROBLEM_ALIGNMENT.md › Explain Why & Social Engineering
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { UI_COPY } from '../config/labels.js';
import { TACTIC_GUIDES } from '../config/tactics.js';

/** Render the Social-Engineering & Manipulation Lab workspace page. */
export function SocialEngineeringPage({ locale }: { readonly locale: Locale }): JSX.Element {
  const copy = UI_COPY[locale];
  return (
    <div>
      <header className="ws-page-header">
        <h1>{copy.tacticsTitle}</h1>
        <p>{copy.tacticsSub}</p>
      </header>
      <div className="surface-grid">
        {TACTIC_GUIDES.map((guide) => (
          <article key={guide.id} className="panel-card">
            <span className="priority-tag">{guide.id.replace('tactic-', '')}</span>
            <h2 style={{ fontSize: '1.05rem', margin: '0.25rem 0 0.4rem' }}>{guide.name}</h2>
            <p style={{ margin: '0 0 0.6rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              {guide.lever}
            </p>
            <p className="quote-chip" style={{ display: 'block', marginBottom: '0.6rem' }}>
              {guide.scamLine}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--status-safe)',
              }}
            >
              Counter-check: {guide.counterScript}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
