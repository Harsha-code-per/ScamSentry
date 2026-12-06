/**
 * Action Rule: emergency financial-loss containment when money or UPI transfer has already occurred.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Context-Driven Action Plan
 */
import { OFFICIAL_CONTACTS } from '../../../config/domain-rules.js';
import type { ActionStep } from '../../../../shared/types/contracts.js';
import type { ActionRule, ActionRuleContext } from './types.js';

/** Priority recovery rule triggered when the user reports having already sent funds. */
export const moneySentRule: ActionRule = {
  id: 'money-sent',
  applies: (ctx: ActionRuleContext) => ctx.exposure === 'sent_money',
  build(ctx: ActionRuleContext): ActionStep {
    if (ctx.locale === 'hi') {
      return {
        id: 'freeze-1930',
        priority: 'immediate',
        title: 'तुरंत 1930 पर कॉल करें और बैंक/UPI ट्रांजेक्शन फ्रीज़ कराएं',
        detail:
          'धोखाधड़ी की रिपोर्ट जितनी जल्दी होगी, पैसा रोकने की संभावना उतनी अधिक होगी। UTR नंबर, स्क्रीनशॉट और भेजने वाले का विवरण सुरक्षित रखें।',
        officialLinkLabel: OFFICIAL_CONTACTS.cyberHelplineLabelHi,
        officialLinkHref: OFFICIAL_CONTACTS.cyberHelplinePhone,
      };
    }
    return {
      id: 'freeze-1930',
      priority: 'immediate',
      title: 'Call 1930 immediately & freeze your bank/UPI account',
      detail:
        'Reporting within the first golden hour maximizes fund-hold recovery. Keep your UTR reference, transaction screenshot, and scammer handle ready.',
      officialLinkLabel: OFFICIAL_CONTACTS.cyberHelplineLabelEn,
      officialLinkHref: OFFICIAL_CONTACTS.cyberHelplinePhone,
    };
  },
};
