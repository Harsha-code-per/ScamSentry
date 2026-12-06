import { describe, expect, it } from 'vitest';
import { buildActionPlan } from '../../../../src/server/features/action-planner/strategies/registry.js';
import { getPreventionDrills } from '../../../../src/server/features/prevention-drill/service.js';

describe('action-planner & prevention-drill services', () => {
  it('adapts action plan order and guidance for sent_money and elder_family context', () => {
    const urgent = buildActionPlan({
      verdict: 'HIGH_RISK',
      audience: 'elder_family',
      exposure: 'sent_money',
      locale: 'en',
    });
    expect(urgent[0]?.id).toBe('freeze-1930');
    expect(urgent[0]?.officialLinkHref).toBe('tel:1930');
    expect(urgent.some((s) => s.id === 'elder-reassure')).toBe(true);

    const hindiClicked = buildActionPlan({
      verdict: 'SUSPICIOUS',
      audience: 'elder_family',
      exposure: 'clicked_link',
      locale: 'hi',
    });
    expect(hindiClicked.some((s) => s.id === 'device-hygiene')).toBe(true);
    expect(hindiClicked.some((s) => s.id === 'elder-reassure')).toBe(true);

    const hindiPaid = buildActionPlan({
      verdict: 'HIGH_RISK',
      audience: 'self',
      exposure: 'sent_money',
      locale: 'hi',
    });
    expect(hindiPaid[0]?.id).toBe('freeze-1930');

    const safeEn = buildActionPlan({
      verdict: 'LIKELY_SAFE',
      audience: 'self',
      exposure: 'clicked_link',
      locale: 'en',
    });
    expect(safeEn.some((s) => s.id === 'device-hygiene')).toBe(true);
    expect(safeEn.some((s) => s.priority === 'verify')).toBe(true);

    const safeHi = buildActionPlan({
      verdict: 'LIKELY_SAFE',
      audience: 'self',
      exposure: 'not_clicked',
      locale: 'hi',
    });
    expect(safeHi[0]?.priority).toBe('verify');
  });

  it('serves localized prevention drills including genuine safe scenarios', () => {
    const en = getPreventionDrills('en');
    const hi = getPreventionDrills('hi');
    expect(en.length).toBeGreaterThanOrEqual(5);
    expect(en.some((d) => !d.isScam)).toBe(true);
    expect(hi.length).toBe(en.length);
  });
});
