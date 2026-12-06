/**
 * Action Rule: device hygiene and remote-app removal when a suspicious link was opened.
 * Collaborators: src/server/features/action-planner/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Context-Driven Action Plan
 */
import type { ActionStep } from '../../../../shared/types/contracts.js';
import type { ActionRule, ActionRuleContext } from './types.js';

/** Rule recommending malware/APK checks after clicking an unverified link. */
export const linkClickedRule: ActionRule = {
  id: 'link-clicked',
  applies: (ctx: ActionRuleContext) =>
    ctx.exposure === 'clicked_link' || ctx.exposure === 'shared_credentials',
  build(ctx: ActionRuleContext): ActionStep {
    if (ctx.locale === 'hi') {
      return {
        id: 'device-hygiene',
        priority: 'immediate',
        title: 'अज्ञात ऐप (APK) या स्क्रीन-शेयर ऐप हटाएं और डिवाइस स्कैन करें',
        detail:
          'लिंक खुलने के बाद यदि कोई फ़ाइल डाउनलोड हुई है या AnyDesk/TeamViewer इंस्टॉल करने को कहा गया, तो उसे तुरंत अनइंस्टॉल करें और ब्राउज़र डेटा साफ़ करें।',
      };
    }
    return {
      id: 'device-hygiene',
      priority: 'immediate',
      title: 'Check downloads, remove screen-share apps, and close the tab',
      detail:
        'Close the page without submitting forms. Uninstall any unexpected APK or remote-control app (AnyDesk, TeamViewer) and run Play Protect / device scan.',
    };
  },
};
