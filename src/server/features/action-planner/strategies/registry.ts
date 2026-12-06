/**
 * Registry and planner service generating prioritized, context-aware action steps.
 * Collaborators: src/server/features/action-planner/strategies/*
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern, PROBLEM_ALIGNMENT.md › Context-Aware Guidance
 */
import type { ActionStep } from '../../../../shared/types/contracts.js';
import { elderProtectionRule } from './elder-protection.js';
import { linkClickedRule } from './link-clicked.js';
import { moneySentRule } from './money-sent.js';
import { otpCompromisedRule } from './otp-compromised.js';
import { preventiveCheckRule } from './preventive-check.js';
import type { ActionRule, ActionRuleContext } from './types.js';

/** Ordered list of action-planning rules (most urgent containment first). */
export const ACTION_PLAN_RULES: readonly ActionRule[] = [
  moneySentRule,
  otpCompromisedRule,
  linkClickedRule,
  elderProtectionRule,
  preventiveCheckRule,
];

/** Build ordered actionable guidance tailored to exposure stage, audience role, verdict, and locale. */
export function buildActionPlan(ctx: ActionRuleContext): readonly ActionStep[] {
  const steps: ActionStep[] = [];
  for (const rule of ACTION_PLAN_RULES) {
    if (rule.applies(ctx)) {
      steps.push(rule.build(ctx));
    }
  }
  return steps;
}
