/**
 * Calm structured empty/loading state card paired with ThreatVerdictPanel before a scan runs.
 * Collaborators: src/client/components/scanner/ThreatVerdictPanel.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Explain Clearly & Empower Citizens
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';

interface CheckGuideRow {
  readonly step: string;
  readonly titleEn: string;
  readonly titleHi: string;
  readonly bodyEn: string;
  readonly bodyHi: string;
}

const CHECK_GUIDE_ROWS: readonly CheckGuideRow[] = [
  {
    step: '01',
    titleEn: 'Domain & Link Forensics',
    titleHi: 'डोमेन और लिंक की असली पहचान',
    bodyEn:
      'Isolates the real owner domain from deceptive subdomains, shorteners, raw IPs, and risky TLDs.',
    bodyHi: 'नकली सबडोमेन, शॉर्ट लिंक और खतरनाक डोमेन एक्सटेंशन को अलग करके असली मालिक दिखाता है।',
  },
  {
    step: '02',
    titleEn: 'Manipulation & Coercion Signals',
    titleHi: 'दबाव और झांसे के संकेत',
    bodyEn:
      'Flags exact phrases demanding OTP/PIN, urgent 2-hour deadlines, prepaid fees, or secrecy.',
    bodyHi: 'OTP/PIN मांग, 2 घंटे की धमकी, एडवांस शुल्क और गोपनीयता दबाव वाले वाक्यांश पकड़ता है।',
  },
  {
    step: '03',
    titleEn: 'Tailored Next Steps',
    titleHi: 'स्थिति के अनुसार अगला कदम',
    bodyEn:
      'Orders immediate actions (1930 helpline, UPI freeze, cybercrime.gov.in) by what has happened so far.',
    bodyHi: 'आपने लिंक खोला है या पैसे भेजे हैं—उसके अनुसार सबसे ज़रूरी कदम क्रम से दिखाता है।',
  },
];

/** Render structured 3-part inspection overview before a scan has been submitted. */
export function VerdictIdleCard({ locale }: { readonly locale: Locale }): JSX.Element {
  return (
    <section className="panel-card verdict-idle-card" aria-live="polite">
      <div>
        <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.15rem' }}>
          {locale === 'hi' ? 'जांच परिणाम यहाँ दिखेंगे' : 'Inspection Results'}
        </h2>
        <p style={{ color: 'var(--ink-secondary)', margin: 0, fontSize: '0.88rem' }}>
          {locale === 'hi'
            ? 'बाईं ओर से कोई उदाहरण चुनें या संदिग्ध संदेश पेस्ट करके तुरंत जांच शुरू करें।'
            : 'Choose a realistic sample or paste any suspicious SMS, link, offer, or email on the left.'}
        </p>
      </div>
      <div className="verdict-guide-list">
        {CHECK_GUIDE_ROWS.map((row) => (
          <div key={row.step} className="verdict-guide-row">
            <span className="verdict-guide-step">{row.step}</span>
            <div>
              <strong>{locale === 'hi' ? row.titleHi : row.titleEn}</strong>
              <p>{locale === 'hi' ? row.bodyHi : row.bodyEn}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="verdict-idle-foot">
        <span>
          {locale === 'hi'
            ? 'मेमोरी-ओनली विश्लेषण • कोई डेटा सेव नहीं'
            : 'Analyzed in memory · zero message storage'}
        </span>
        <a href="tel:1930" className="verdict-helpline-link">
          {locale === 'hi' ? 'आपातकालीन हेल्पलाइन 1930' : 'Helpline: 1930'}
        </a>
      </div>
    </section>
  );
}
