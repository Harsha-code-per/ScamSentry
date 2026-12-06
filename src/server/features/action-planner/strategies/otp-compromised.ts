/**
 * Action Rule: immediate credential and OTP lockdown when secrets were shared.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Context-Driven Action Plan
 */
import { OFFICIAL_CONTACTS } from '../../../config/domain-rules.js';
import type { ActionStep } from '../../../../shared/types/contracts.js';
import type { ActionRule, ActionRuleContext } from './types.js';

/** Rule guiding urgent password, card, and UPI PIN resets after credential exposure. */
export const otpCompromisedRule: ActionRule = {
  id: 'otp-compromised',
  applies: (ctx: ActionRuleContext) =>
    ctx.exposure === 'shared_credentials' || ctx.exposure === 'sent_money',
  build(ctx: ActionRuleContext): ActionStep {
    if (ctx.locale === 'hi') {
      return {
        id: 'reset-credentials',
        priority: 'immediate',
        title: 'बैंक पासवर्ड, UPI PIN और कार्ड तुरंत ब्लॉक या बदलें',
        detail:
          'यदि आपने OTP, PIN या पासवर्ड साझा किया है, तो किसी अन्य सुरक्षित फोन से तुरंत अपने बैंक की हेल्पलाइन पर कार्ड/नेटबैंकिंग लॉक कराएं।',
        officialLinkLabel: OFFICIAL_CONTACTS.cyberPortalLabelHi,
        officialLinkHref: OFFICIAL_CONTACTS.cyberPortalUrl,
      };
    }
    return {
      id: 'reset-credentials',
      priority: 'immediate',
      title: 'Lock cards, reset banking passwords, and change UPI PIN',
      detail:
        'Use your official banking app or helpline from a trusted device to disable compromised cards, revoke active sessions, and rotate passwords.',
      officialLinkLabel: OFFICIAL_CONTACTS.cyberPortalLabelEn,
      officialLinkHref: OFFICIAL_CONTACTS.cyberPortalUrl,
    };
  },
};
