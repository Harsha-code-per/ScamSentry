/**
 * Centralized bilingual UI copy (English & Devanagari Hindi) for ScamSentry landing and workspace.
 * Keeps copy natural, editorial, and free of hype badges or AI-status labels.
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
  readonly heroHeadline: string;
  readonly heroSubhead: string;
  readonly heroCta: string;
  readonly heroSecondaryCta: string;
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
  heroHeadline: 'Pause before you tap. Know what’s real.',
  heroSubhead:
    'Phishing messages, fraudulent websites, fake offers, suspicious emails, and pressure calls—inspected in seconds with plain-language reasons and clear next steps.',
  heroCta: 'Open Threat Scanner',
  heroSecondaryCta: 'Inspect a Website Link',
  privacyGuarantee:
    'Your pasted messages are inspected in memory and never stored in any database.',
  emergencyHeading: 'Already sent money or shared an OTP?',
  emergencyBody:
    'In India, call the National Cyber Crime Helpline 1930 immediately or report at cybercrime.gov.in within the first hour.',
  emergencyCta: 'Call 1930 Helpline',
  scannerTitle: 'Threat Scanner',
  scannerSub:
    'Paste any message, email, offer, or link. Tell us what has happened so your action plan fits your exact situation.',
  analyzeBtn: 'Check Message',
  analyzingBtn: 'Checking Signals…',
  shareFamilyBtn: 'Copy Family Warning',
  copiedAlertText: 'Copied warning summary to clipboard.',
  urlTitle: 'Website & Link Forensics',
  urlSub:
    'Break any suspicious URL into protocol, hidden subdomains, and real owner domain before opening it.',
  drillTitle: 'Prevention & Scam Drill',
  drillSub:
    'Practice spotting real-world digital scams and keep verified cybercrime helplines one tap away.',
  tacticsTitle: 'Manipulation Lab',
  tacticsSub:
    'Understand the six psychological levers scammers rely on—and the calm verification question that breaks each trap.',
};

const HI_COPY: UiCopy = {
  brandTitle: 'ScamSentry',
  skipToMain: 'मुख्य सामग्री पर जाएं',
  switchLanguageLabel: 'भाषा बदलकर English करें',
  switchLanguageCompact: 'English',
  heroHeadline: 'लिंक दबाने से पहले रुकें। सच जानें।',
  heroSubhead:
    'संदिग्ध SMS, नकली वेबसाइट, फर्जी नौकरी या इनाम के ऑफर, संदिग्ध ईमेल और दबाव वाली कॉल की तुरंत जांच करें—सरल कारणों और स्पष्ट अगले कदमों के साथ।',
  heroCta: 'स्कैम स्कैनर खोलें',
  heroSecondaryCta: 'वेबसाइट लिंक जांचें',
  privacyGuarantee: 'आपके द्वारा जांचा गया संदेश केवल मेमोरी में जांचा जाता है और कभी सेव नहीं किया जाता।',
  emergencyHeading: 'क्या आप पहले ही पैसे भेज चुके हैं या OTP साझा कर चुके हैं?',
  emergencyBody:
    'भारत में तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट दर्ज करें।',
  emergencyCta: '1930 हेल्पलाइन पर कॉल करें',
  scannerTitle: 'खतरा स्कैनर',
  scannerSub: 'कोई भी संदेश, ईमेल, ऑफर या लिंक पेस्ट करें। अपनी स्थिति चुनें ताकि हम सटीक सुरक्षा कदम बता सकें।',
  analyzeBtn: 'संदेश जांचें',
  analyzingBtn: 'संकेतों की जांच हो रही है…',
  shareFamilyBtn: 'परिवार चेतावनी कॉपी करें',
  copiedAlertText: 'चेतावनी संदेश क्लिपबोर्ड पर कॉपी हो गया।',
  urlTitle: 'वेबसाइट और लिंक जांच',
  urlSub: 'लिंक खोलने से पहले उसका असली डोमेन, नकली सबडोमेन और ब्रांड नकल की पहचान देखें।',
  drillTitle: 'बचाव अभ्यास और हेल्पलाइन',
  drillSub: 'असली और नकली संदेशों में अंतर पहचानने का अभ्यास करें और आधिकारिक हेल्पलाइन नंबर तुरंत पाएं।',
  tacticsTitle: 'दबाव के तरीके',
  tacticsSub: 'जानें कि ठग डर, लालच या जल्दबाज़ी का उपयोग कैसे करते हैं और हर जाल को कैसे तोड़ें।',
};

/** Dictionary lookup by locale. */
export const UI_COPY: Readonly<Record<Locale, UiCopy>> = {
  en: EN_COPY,
  hi: HI_COPY,
};
