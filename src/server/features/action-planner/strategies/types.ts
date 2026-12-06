/**
 * Strategy contract for context-aware scam prevention and recovery action rules.
 * Collaborators: src/server/features/action-planner/strategies/registry.ts
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern, PROBLEM_ALIGNMENT.md › Actionable Guidance
 */
import type {
  ActionStep,
  AudienceRole,
  ExposureStage,
  Locale,
  RiskVerdict,
} from '../../../../shared/types/contracts.js';

/** Context evaluated by each action-planning rule. */
export interface ActionRuleContext {
  readonly verdict: RiskVerdict;
  readonly audience: AudienceRole;
  readonly exposure: ExposureStage;
  readonly locale: Locale;
}

/** Strategy rule generating a context-specific user action step when applicable. */
export interface ActionRule {
  readonly id: string;
  applies(ctx: ActionRuleContext): boolean;
  build(ctx: ActionRuleContext): ActionStep;
}
