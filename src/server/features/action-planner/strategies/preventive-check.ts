/**
 * Action Rule: baseline preventive verification and scam reporting on official channels.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Prevent Digital Scams
 */
import { OFFICIAL_CONTACTS } from '../../../config/domain-rules.js';
import type { ActionStep, RiskVerdict } from '../../../../shared/types/contracts.js';
import type { ActionRule, ActionRuleContext } from './types.js';

function buildHindiPreventive(verdict: RiskVerdict): ActionStep {
  const isSafe = verdict === 'LIKELY_SAFE';
  return {
    id: 'verify-report-chakshu',
    priority: isSafe ? 'verify' : 'prevent',
    title: isSafe
      ? 'संदेश सामान्य दिखता है, फिर भी आधिकारिक ऐप से मिलान करें'
      : 'भेजने वाले को ब्लॉक करें और संचार साथी (चक्षु) पर रिपोर्ट करें',
    detail: isSafe
      ? 'कोई स्पष्ट धोखाधड़ी संकेत नहीं मिला, लेकिन किसी भी भुगतान से पहले अपने आधिकारिक बैंक या सेवा ऐप में स्थिति जांचें।'
      : 'संदिग्ध नंबर को ब्लॉक करें और दूसरों को बचाने के लिए संदिग्ध SMS/कॉल को सरकारी चक्षु पोर्टल पर दर्ज करें।',
    officialLinkLabel: OFFICIAL_CONTACTS.chakshuLabelHi,
    officialLinkHref: OFFICIAL_CONTACTS.chakshuUrl,
  };
}

function buildEnglishPreventive(verdict: RiskVerdict): ActionStep {
  const isSafe = verdict === 'LIKELY_SAFE';
  return {
    id: 'verify-report-chakshu',
    priority: isSafe ? 'verify' : 'prevent',
    title: isSafe
      ? 'No obvious scam indicators, still confirm inside official app'
      : 'Block the sender and report to Chakshu / Sanchar Saathi',
    detail: isSafe
      ? 'Although no threat signals matched, always confirm account notices inside your verified official app rather than via message links.'
      : 'Do not reply or tap links. Block the sender on SMS/WhatsApp/email and report the fraudulent communication to protect others.',
    officialLinkLabel: OFFICIAL_CONTACTS.chakshuLabelEn,
    officialLinkHref: OFFICIAL_CONTACTS.chakshuUrl,
  };
}

/** Rule providing verification and official reporting actions across all risk tiers. */
export const preventiveCheckRule: ActionRule = {
  id: 'preventive-check',
  applies: () => true,
  build(ctx: ActionRuleContext): ActionStep {
    return ctx.locale === 'hi'
      ? buildHindiPreventive(ctx.verdict)
      : buildEnglishPreventive(ctx.verdict);
  },
};
