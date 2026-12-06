/**
 * Action Rule: elder-friendly reassurance and independent family callback guidance.
 * Collaborators: src/server/features/action-planner/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Elder & Family Accessibility
 */
import type { ActionStep } from '../../../../shared/types/contracts.js';
import type { ActionRule, ActionRuleContext } from './types.js';

/** Rule tailored to families helping parents or elderly relatives navigate digital threats. */
export const elderProtectionRule: ActionRule = {
  id: 'elder-protection',
  applies: (ctx: ActionRuleContext) => ctx.audience === 'elder_family',
  build(ctx: ActionRuleContext): ActionStep {
    if (ctx.locale === 'hi') {
      return {
        id: 'elder-reassure',
        priority: 'verify',
        title: 'परिवार के सदस्य से शांत रहकर अलग नंबर से पुष्टि करें',
        detail:
          'यदि संदेश किसी रिश्तेदार या बैंक अधिकारी का दावा करता है, तो उस लिंक या नए नंबर पर नहीं, बल्कि पहले से सेव नंबर पर कॉल करके पुष्टि करें।',
      };
    }
    return {
      id: 'elder-reassure',
      priority: 'verify',
      title: 'Verify calmly on a previously saved number first',
      detail:
        'Reassure your family member not to panic. Confirm any claimed bank alert or relative emergency by calling a known saved contact directly.',
    };
  },
};
