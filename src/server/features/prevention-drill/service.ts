/**
 * Bilingual interactive "Spot the Scam" drill service used by the Prevention Playbook view.
 * Collaborators: src/server/config/drill-scenarios.ts, src/server/features/prevention-drill/routes.ts
 * Governs: PROBLEM_ALIGNMENT.md › Prevention & User Empowerment
 */
import type { DrillScenario, Locale } from '../../../shared/types/contracts.js';
import { DRILLS_EN, DRILLS_HI } from '../../config/drill-scenarios.js';

/** Return localized interactive scam-prevention drills. */
export function getPreventionDrills(locale: Locale): readonly DrillScenario[] {
  return locale === 'hi' ? DRILLS_HI : DRILLS_EN;
}
