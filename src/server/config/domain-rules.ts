/**
 * Declarative domain knowledge tables: protected brands, risky TLDs, shorteners, and official helplines.
 * Data tables replace sprawling conditional chains so rules remain auditable and easy to extend.
 * Collaborators: src/server/features/url-forensics/*, src/server/features/action-planner/*
 * Governs: CODE_QUALITY.md › Data Over Branches, PROBLEM_ALIGNMENT.md › Sources
 */

/** Protected brand entry used to detect typosquatting and subdomain impersonation. */
export interface ProtectedBrand {
  readonly brand: string;
  readonly officialDomains: readonly string[];
  readonly keywords: readonly string[];
}

/** Brands commonly impersonated in digital scams. */
export const PROTECTED_BRANDS: readonly ProtectedBrand[] = [
  {
    brand: 'State Bank of India (SBI)',
    officialDomains: ['sbi.co.in', 'onlinesbi.sbi'],
    keywords: ['sbi', 'onlinesbi', 'yono'],
  },
  { brand: 'HDFC Bank', officialDomains: ['hdfcbank.com'], keywords: ['hdfc', 'hdfcbank'] },
  { brand: 'ICICI Bank', officialDomains: ['icicibank.com'], keywords: ['icici', 'icicibank'] },
  {
    brand: 'NPCI / UPI',
    officialDomains: ['npci.org.in', 'bhimupi.org.in'],
    keywords: ['npci', 'bhim', 'upi'],
  },
  { brand: 'Paytm', officialDomains: ['paytm.com'], keywords: ['paytm'] },
  { brand: 'PhonePe', officialDomains: ['phonepe.com'], keywords: ['phonepe'] },
  {
    brand: 'Google Pay',
    officialDomains: ['pay.google.com', 'google.com'],
    keywords: ['gpay', 'googlepay'],
  },
  { brand: 'IRCTC', officialDomains: ['irctc.co.in'], keywords: ['irctc'] },
  { brand: 'India Post', officialDomains: ['indiapost.gov.in'], keywords: ['indiapost', 'epost'] },
  {
    brand: 'Income Tax India',
    officialDomains: ['incometax.gov.in'],
    keywords: ['incometax', 'efiling'],
  },
  { brand: 'Amazon', officialDomains: ['amazon.in', 'amazon.com'], keywords: ['amazon', 'amzn'] },
  { brand: 'PayPal', officialDomains: ['paypal.com'], keywords: ['paypal'] },
  {
    brand: 'Microsoft',
    officialDomains: ['microsoft.com', 'live.com'],
    keywords: ['microsoft', 'office365'],
  },
];

/** Top-level domains heavily abused in credential-harvesting and fake-offer campaigns. */
export const RISKY_TLDS: readonly string[] = [
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'xyz',
  'top',
  'club',
  'buzz',
  'click',
  'loan',
  'work',
  'support',
  'icu',
  'vip',
];

/** Known URL shortener hostnames that obscure final destinations. */
export const URL_SHORTENER_HOSTS: readonly string[] = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
];

/** Deterministic forensic risk weights for URL inspection strategies. */
export const URL_RULE_WEIGHTS = {
  brandImpersonation: 48,
  typosquat: 42,
  userinfoTrick: 45,
  rawIpHost: 42,
  punycodeHomograph: 35,
  insecureHttpSensitive: 24,
  riskyTld: 28,
  deepSubdomain: 22,
  maxSafeHostnameSegments: 4,
  shortenerRedirect: 32,
} as const;

/** Deterministic forensic risk weights for message and social-engineering strategies. */
export const SCAM_RULE_WEIGHTS = {
  credentialHarvest: 42,
  paymentTrap: 40,
  urgencyCoercion: 26,
  fakeOffer: 34,
  impersonation: 28,
  phishingLinkHigh: 38,
  phishingLinkMedium: 20,
} as const;

/** Official Indian and global cybercrime reporting contacts referenced in action plans. */
export const OFFICIAL_CONTACTS = {
  cyberHelplinePhone: 'tel:1930',
  cyberHelplineLabelEn: 'Call National Cyber Crime Helpline 1930',
  cyberHelplineLabelHi: 'राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें',
  cyberPortalUrl: 'https://cybercrime.gov.in',
  cyberPortalLabelEn: 'Report at cybercrime.gov.in',
  cyberPortalLabelHi: 'cybercrime.gov.in पर रिपोर्ट दर्ज करें',
  chakshuUrl: 'https://sancharsaathi.gov.in/sfc/',
  chakshuLabelEn: 'Report Fraud SMS/Call on Chakshu',
  chakshuLabelHi: 'संचार साथी (चक्षु) पर संदिग्ध कॉल/SMS रिपोर्ट करें',
  rbiSachetUrl: 'https://sachet.rbi.org.in',
  rbiSachetLabelEn: 'Verify Financial Entity on RBI Sachet',
  rbiSachetLabelHi: 'RBI Sachet पर वित्तीय संस्था की जांच करें',
} as const;
