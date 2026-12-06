/**
 * Centralized bilingual UI copy (English & Devanagari Hindi) for ScamSentry landing and workspace.
 * Written in calm, plain words suited for elders and first-time smartphone users.
 * Collaborators: src/client/pages/*, src/client/components/*
 * Governs: ACCESSIBILITY.md › Plain Language & Bilingual Support
 */
import type { Locale } from '../../shared/types/contracts.js';

/** Localized UI copy dictionary shape. */
export interface UiCopy {
  readonly brandTitle: string;
  readonly skipToMain: string;
  readonly switchLanguageLabel: string;
  readonly switchLanguageCompact: string;
  readonly heroEyebrow: string;
  readonly heroHeadline: string;
  readonly heroSubhead: string;
  readonly heroCta: string;
  readonly heroSecondaryCta: string;
  readonly statusLiveAi: string;
  readonly statusFallback: string;
  readonly privacyGuarantee: string;
  readonly emergencyHeading: string;
  readonly emergencyBody: string;
  readonly emergencyCta: string;
  readonly scannerTitle: string;
  readonly scannerSub: string;
  readonly analyzeBtn: string;
  readonly analyzingBtn: string;
  readonly shareFamilyBtn: string;
  readonly copiedAlertText: string;
  readonly urlTitle: string;
  readonly urlSub: string;
  readonly drillTitle: string;
  readonly drillSub: string;
  readonly tacticsTitle: string;
  readonly tacticsSub: string;
}

const EN_COPY: UiCopy = {
  brandTitle: 'ScamSentry',
  skipToMain: 'Skip to main content',
  switchLanguageLabel: 'Switch interface language to हिन्दी',
  switchLanguageCompact: 'हिन्दी',
  heroEyebrow: 'AI Scam Shield • Detect, Explain & Prevent',
  heroHeadline: 'Pause before you tap. Stamp the scam first.',
  heroSubhead:
    'Inspect suspicious SMS messages, fraudulent websites, fake job offers, phishing emails, and pressure calls in seconds—with plain-language reasons and exact next steps.',
  heroCta: 'Open Scam Shield',
  heroSecondaryCta: 'Inspect a Website Link',
  statusLiveAi: 'Rules Engine + Gemini AI Ready',
  statusFallback: 'Deterministic Rules Engine Ready',
  privacyGuarantee:
    'Privacy promise: Your pasted messages are analyzed in memory and never stored in any database.',
  emergencyHeading: 'Already sent money or shared an OTP?',
  emergencyBody:
    'In India, call the National Cyber Crime Helpline 1930 immediately or report at cybercrime.gov.in within the golden hour.',
  emergencyCta: 'Call 1930 Helpline',
  scannerTitle: 'Threat Scanner & Forensic Verdict',
  scannerSub:
    'Paste any message, email, offer, or link. Tell us your context so our recovery plan fits your exact situation.',
  analyzeBtn: 'Check for Scams',
  analyzingBtn: 'Inspecting Threat Signals…',
  shareFamilyBtn: 'Copy Family Warning Alert',
  copiedAlertText: 'Copied warning summary to clipboard.',
  urlTitle: 'Website & Link Forensics',
  urlSub:
    'Break any suspicious URL into protocol, hidden subdomains, and real registrable domain before clicking.',
  drillTitle: 'Prevention Playbook & Spot-the-Scam Drill',
  drillSub:
    'Practice spotting real-world Indian digital scams and keep verified cybercrime helplines one tap away.',
  tacticsTitle: 'Social-Engineering & Manipulation Lab',
  tacticsSub:
    'Understand the six psychological levers scammers use—and the calm verification question that breaks each trap.',
};

const HI_COPY: UiCopy = {
  brandTitle: 'ScamSentry',
  skipToMain: 'मुख्य सामग्री पर जाएं',
  switchLanguageLabel: 'भाषा बदलकर English करें',
  switchLanguageCompact: 'English',
  heroEyebrow: 'AI स्कैम शील्ड • पहचानें, समझें और बचें',
  heroHeadline: 'लिंक दबाने से पहले रुकें। सच की मुहर लगाएं।',
  heroSubhead:
    'संदिग्ध SMS, नकली वेबसाइट, फर्जी नौकरी या इनाम के ऑफर, संदिग्ध ईमेल और दबाव वाली कॉल की तुरंत जांच करें—सरल कारणों और स्पष्ट कदमों के साथ।',
  heroCta: 'स्कैम शील्ड खोलें',
  heroSecondaryCta: 'वेबसाइट लिंक जांचें',
  statusLiveAi: 'नियम इंजन + Gemini AI सक्रिय',
  statusFallback: 'नियम आधारित सुरक्षा इंजन सक्रिय',
  privacyGuarantee:
    'गोपनीयता वादा: आपके द्वारा जांचा गया संदेश केवल मेमोरी में जांचा जाता है और कभी सेव नहीं किया जाता।',
  emergencyHeading: 'क्या आप पहले ही पैसे भेज चुके हैं या OTP साझा कर चुके हैं?',
  emergencyBody:
    'भारत में तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट दर्ज करें।',
  emergencyCta: '1930 हेल्पलाइन पर कॉल करें',
  scannerTitle: 'खतरा स्कैनर और फोरेंसिक निर्णय',
  scannerSub: 'कोई भी संदेश, ईमेल, ऑफर या लिंक पेस्ट करें। अपनी स्थिति चुनें ताकि हम सटीक सुरक्षा कदम बता सकें।',
  analyzeBtn: 'धोखाधड़ी की जांच करें',
  analyzingBtn: 'संकेतों की जांच हो रही है…',
  shareFamilyBtn: 'परिवार चेतावनी संदेश कॉपी करें',
  copiedAlertText: 'चेतावनी संदेश क्लिपबोर्ड पर कॉपी हो गया।',
  urlTitle: 'वेबसाइट और लिंक फोरेंसिक जांच',
  urlSub: 'लिंक खोलने से पहले उसका असली डोमेन, नकली सबडोमेन और ब्रांड नकल की पहचान देखें।',
  drillTitle: 'बचाव अभ्यास और साइबर हेल्पलाइन',
  drillSub: 'असली और नकली संदेशों में अंतर पहचानने का अभ्यास करें और आधिकारिक हेल्पलाइन नंबर तुरंत पाएं।',
  tacticsTitle: 'सोशल इंजीनियरिंग और मानसिक दबाव प्रयोगशाला',
  tacticsSub: 'जानें कि ठग डर, लालच या जल्दबाज़ी का उपयोग कैसे करते हैं और हर जाल को कैसे तोड़ें।',
};

/** Dictionary lookup by locale. */
export const UI_COPY: Readonly<Record<Locale, UiCopy>> = {
  en: EN_COPY,
  hi: HI_COPY,
};
