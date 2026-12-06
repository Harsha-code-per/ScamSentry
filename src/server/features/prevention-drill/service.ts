/**
 * Bilingual interactive "Spot the Scam" drill repository used by the Prevention Playbook view.
 * Includes both real-world scam traps and genuine safe notices so users sharpen discrimination.
 * Collaborators: src/server/features/prevention-drill/routes.ts
 * Governs: PROBLEM_ALIGNMENT.md › Prevention & User Empowerment
 */
import type { DrillScenario, Locale } from '../../../shared/types/contracts.js';

const DRILLS_EN: readonly DrillScenario[] = [
  {
    id: 'drill-sbi-kyc',
    channel: 'phishing_message',
    sender: '+91-98201-44910',
    prompt:
      'Dear Customer, your SBI YONO KYC expires tonight. Update PAN within 2 hours at http://sbi-kyc-verify.xyz or account will be blocked.',
    isScam: true,
    keyRedFlag:
      'Lookalike .xyz domain + 2-hour block threat from a personal 10-digit mobile number.',
    explanation:
      'Banks never send KYC deadlines from personal mobile numbers or non-official domains.',
  },
  {
    id: 'drill-upi-refund',
    channel: 'social_engineering',
    sender: 'Marketplace Buyer (+91-81002-77312)',
    prompt:
      'I sent your advance payment! Scan this QR code and enter your UPI PIN to receive ₹4,500 in your account.',
    isScam: true,
    keyRedFlag: 'Asking you to scan a QR code and enter your UPI PIN to RECEIVE money.',
    explanation: 'Entering a UPI PIN always authorizes sending money out—never receiving it.',
  },
  {
    id: 'drill-irctc-real',
    channel: 'phishing_message',
    sender: 'VM-IRCTCi',
    prompt:
      'PNR 4829104521 confirmed for Train 12723 Telangana Exp on 14 Dec. View ticket in the official IRCTC Rail Connect app or https://www.irctc.co.in.',
    isScam: false,
    keyRedFlag: 'Official irctc.co.in domain, no urgency, no OTP/PIN or payment link.',
    explanation:
      'This notification directs you to the genuine .co.in domain and asks for no credentials.',
  },
  {
    id: 'drill-wfh-task',
    channel: 'fake_offer',
    sender: 'Telegram HR Recruiter',
    prompt:
      'Work from home! Earn Rs 3,500 daily just liking videos. Pay a small ₹990 registration fee first to unlock VIP tasks.',
    isScam: true,
    keyRedFlag: 'Guaranteed daily pay paired with an upfront registration fee.',
    explanation:
      'Legitimate employers never charge candidates a deposit or registration fee to work.',
  },
  {
    id: 'drill-customs-arrest',
    channel: 'social_engineering',
    sender: 'Unknown Video Call (CBI Officer)',
    prompt:
      'Your Aadhaar is linked to a seized customs parcel. Stay on video call, do not tell anyone, and transfer ₹50,000 for verification.',
    isScam: true,
    keyRedFlag: '"Digital arrest" secrecy demand + immediate verification transfer.',
    explanation:
      'Indian police and CBI never conduct "digital arrests" or demand verification money.',
  },
];

const DRILLS_HI: readonly DrillScenario[] = [
  {
    id: 'drill-sbi-kyc',
    channel: 'phishing_message',
    sender: '+91-98201-44910',
    prompt:
      'प्रिय ग्राहक, आपका SBI YONO KYC आज रात समाप्त हो रहा है। खाता ब्लॉक होने से बचाने के लिए 2 घंटे में http://sbi-kyc-verify.xyz पर PAN अपडेट करें।',
    isScam: true,
    keyRedFlag: 'नकली .xyz लिंक + निजी मोबाइल नंबर से 2 घंटे में खाता बंद करने की धमकी।',
    explanation: 'बैंक कभी निजी 10-अंकीय नंबर या नकली .xyz डोमेन से KYC लिंक नहीं भेजते।',
  },
  {
    id: 'drill-upi-refund',
    channel: 'social_engineering',
    sender: 'खरीदार (+91-81002-77312)',
    prompt: 'मैंने आपका एडवांस भेज दिया है! ₹4,500 प्राप्त करने के लिए यह QR कोड स्कैन करें और UPI PIN डालें।',
    isScam: true,
    keyRedFlag: 'पैसे प्राप्त करने के लिए QR कोड स्कैन और UPI PIN मांगना।',
    explanation: 'UPI PIN केवल पैसे भेजने के लिए होता है, पैसे प्राप्त करने के लिए कभी नहीं।',
  },
  {
    id: 'drill-irctc-real',
    channel: 'phishing_message',
    sender: 'VM-IRCTCi',
    prompt:
      'PNR 4829104521 ट्रेन 12723 के लिए कन्फर्म है। आधिकारिक IRCTC ऐप या https://www.irctc.co.in पर टिकट देखें।',
    isScam: false,
    keyRedFlag: 'असली irctc.co.in डोमेन, कोई दबाव या OTP/PIN की मांग नहीं।',
    explanation: 'यह सूचना आधिकारिक वेबसाइट पर भेजती है और कोई गोपनीय जानकारी नहीं मांगती।',
  },
  {
    id: 'drill-wfh-task',
    channel: 'fake_offer',
    sender: 'Telegram HR',
    prompt:
      'घर से काम! वीडियो लाइक करके रोज़ ₹3,500 कमाएं। VIP टास्क खोलने के लिए पहले ₹990 रजिस्ट्रेशन शुल्क जमा करें।',
    isScam: true,
    keyRedFlag: 'रोज़ भारी कमाई का लालच और पहले रजिस्ट्रेशन फीस की मांग।',
    explanation: 'असली कंपनियां नौकरी देने के लिए कभी अग्रिम शुल्क नहीं लेतीं।',
  },
  {
    id: 'drill-customs-arrest',
    channel: 'social_engineering',
    sender: 'अज्ञात वीडियो कॉल',
    prompt:
      'आपके आधार से जुड़ा कस्टम पार्सल पकड़ा गया है। वीडियो कॉल पर रहें, किसी को न बताएं और जांच के लिए ₹50,000 भेजें।',
    isScam: true,
    keyRedFlag: '"डिजिटल अरेस्ट" की धमकी, गोपनीयता का दबाव और पैसे की मांग।',
    explanation: 'पुलिस या CBI कभी वीडियो कॉल पर जांच के नाम पर पैसे नहीं मांगती।',
  },
];

/** Return localized interactive scam-prevention drills. */
export function getPreventionDrills(locale: Locale): readonly DrillScenario[] {
  return locale === 'hi' ? DRILLS_HI : DRILLS_EN;
}
