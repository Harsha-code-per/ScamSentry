/**
 * Pure URL forensics service evaluating extracted links and standalone URL inspections.
 * Computes deterministic URL risk scores, domain anatomy, and safe verification guidance.
 * Collaborators: src/server/features/url-forensics/strategies/registry.ts, src/server/lib/url-parser.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import type {
  ActionStep,
  InspectUrlRequest,
  InspectUrlResponse,
  RiskVerdict,
  UrlFinding,
} from '../../../shared/types/contracts.js';
import {
  HIGH_RISK_THRESHOLD,
  MAX_RISK_SCORE,
  SUSPICIOUS_RISK_THRESHOLD,
} from '../../config/limits.js';
import { OFFICIAL_CONTACTS } from '../../config/domain-rules.js';
import { badRequestError } from '../../lib/errors.js';
import { parseCandidateUrl, type ParsedUrlParts } from '../../lib/url-parser.js';
import { URL_FORENSIC_STRATEGIES } from './strategies/registry.js';
import type { UrlFlag } from './strategies/types.js';

function classifyRisk(score: number): RiskVerdict {
  if (score >= HIGH_RISK_THRESHOLD) {
    return 'HIGH_RISK';
  }
  if (score >= SUSPICIOUS_RISK_THRESHOLD) {
    return 'SUSPICIOUS';
  }
  return 'LIKELY_SAFE';
}

function buildDomainAnatomy(parsed: ParsedUrlParts): InspectUrlResponse['anatomy'] {
  const parts = parsed.hostname.split('.');
  const tld = parts.at(-1) ?? '';
  const registrable =
    parts.length >= 3 && (parts.at(-2) === 'co' || parts.at(-2) === 'gov' || parts.at(-2) === 'org')
      ? parts.slice(-3).join('.')
      : parts.slice(-2).join('.');
  const subdomain =
    parts.length > registrable.split('.').length
      ? parts.slice(0, -registrable.split('.').length).join('.')
      : '(none)';
  return {
    schemeLabel: parsed.protocol.toUpperCase(),
    subdomainLabel: subdomain,
    registrableDomain: registrable,
    tldLabel: `.${tld}`,
    queryLabel: parsed.query || '(none)',
  };
}

function buildUrlGuidance(verdict: RiskVerdict, locale: 'en' | 'hi'): ActionStep[] {
  if (locale === 'hi') {
    return [
      {
        id: 'url-verify-official',
        priority: verdict === 'LIKELY_SAFE' ? 'verify' : 'immediate',
        title:
          verdict === 'HIGH_RISK'
            ? 'इस लिंक को बिल्कुल न खोलें'
            : 'ब्राउज़र में आधिकारिक वेबसाइट स्वयं टाइप करें',
        detail: 'किसी भी SMS या ईमेल लिंक के बजाय सीधे आधिकारिक ऐप या बैंक की सत्यापित वेबसाइट खोलें।',
        officialLinkLabel: OFFICIAL_CONTACTS.cyberPortalLabelHi,
        officialLinkHref: OFFICIAL_CONTACTS.cyberPortalUrl,
      },
    ];
  }
  return [
    {
      id: 'url-verify-official',
      priority: verdict === 'LIKELY_SAFE' ? 'verify' : 'immediate',
      title:
        verdict === 'HIGH_RISK'
          ? 'Do not open or log into this link'
          : 'Navigate directly via official app or bookmark',
      detail:
        'Look closely at the bold registrable domain before the first slash. Type the official website manually instead of trusting unsolicited links.',
      officialLinkLabel: OFFICIAL_CONTACTS.cyberPortalLabelEn,
      officialLinkHref: OFFICIAL_CONTACTS.cyberPortalUrl,
    },
  ];
}

/** Score parsed URL parts using all registered URL forensic strategies. */
export function evaluateParsedUrl(parsed: ParsedUrlParts, claimedBrand = ''): UrlFinding {
  const flags: UrlFlag[] = [];
  let matchedBrand: string | null = null;

  for (const strategy of URL_FORENSIC_STRATEGIES) {
    const flag = strategy.evaluate({ url: parsed, claimedBrand });
    if (flag) {
      flags.push(flag);
      if (flag.matchedBrand && !matchedBrand) {
        matchedBrand = flag.matchedBrand;
      }
    }
  }
  const rawScore = flags.reduce((acc, item) => acc + item.weight, 0);
  const riskScore = Math.min(MAX_RISK_SCORE, rawScore);

  return {
    rawUrl: parsed.rawUrl,
    hostname: parsed.hostname,
    protocol: parsed.protocol,
    path: parsed.path,
    riskScore,
    verdict: classifyRisk(riskScore),
    impersonatedBrand: matchedBrand,
    flags: flags.map(({ id, label, severity, detail }) => ({ id, label, severity, detail })),
  };
}

/** Inspect a standalone URL submitted to POST /api/inspect-url. */
export function inspectStandaloneUrl(request: InspectUrlRequest): InspectUrlResponse {
  const parsed = parseCandidateUrl(request.url);
  if (!parsed) {
    throw badRequestError('Enter a valid website address or domain (e.g. https://example.com).');
  }
  const finding = evaluateParsedUrl(parsed, request.claimedBrand);
  return {
    finding,
    safeGuidance: buildUrlGuidance(finding.verdict, request.locale),
    anatomy: buildDomainAnatomy(parsed),
  };
}
