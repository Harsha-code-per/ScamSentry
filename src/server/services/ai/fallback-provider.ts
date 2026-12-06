/**
 * Deterministic fallback forensic explainer used when Gemini API is unconfigured or unavailable.
 * Implements ThreatExplainerPort in English and Hindi using engine-computed signals only.
 * Collaborators: src/server/types/ports.ts, src/server/services/ai/gemini-chain.ts
 * Governs: EFFICIENCY.md › Fail-Safe Fallback, PROBLEM_ALIGNMENT.md › Offline & Resilient
 */
import type { AiExplanationPayload, RiskVerdict } from '../../../shared/types/contracts.js';
import type { ExplainerInput, ExplainerResult, ThreatExplainerPort } from '../../types/ports.js';

function buildHindiPayload(input: ExplainerInput): AiExplanationPayload {
  const topSignal = input.signals[0];
  const quotes = input.signals.map((s) => s.matchedQuote).slice(0, 4);
  const verdictHead: Readonly<Record<RiskVerdict, string>> = {
    HIGH_RISK: `उच्च जोखिम (${String(input.riskScore)}/100): यह संदिग्ध संदेश या धोखाधड़ी का प्रयास प्रतीत होता है।`,
    SUSPICIOUS: `सावधानी बरतें (${String(input.riskScore)}/100): आगे बढ़ने से पहले आधिकारिक स्रोत से पुष्टि करें।`,
    LIKELY_SAFE: `कम जोखिम (${String(input.riskScore)}/100): कोई बड़ा धोखाधड़ी संकेत नहीं मिला।`,
  };
  return {
    headlineSummary: verdictHead[input.verdict],
    plainLanguageWhy: topSignal
      ? `${topSignal.title}: जांच में "${topSignal.matchedQuote}" जैसे संकेत मिले जो अक्सर ऑनलाइन ठगी में उपयोग होते हैं।`
      : 'नियम-आधारित जांच में किसी तत्काल ठगी संकेत की पुष्टि नहीं हुई, फिर भी हमेशा आधिकारिक ऐप से जांच करें।',
    manipulationSummary:
      input.signals.length > 0
        ? `पहचाने गए दबाव के तरीके: ${input.signals.map((s) => s.tactic).join(', ')}।`
        : 'कोई तीव्र मानसिक दबाव या संदेहास्पद लिंक नहीं मिला।',
    verifiedQuotes: quotes,
    familyShareTip:
      'परिवार को चेतावनी: अनजान लिंक पर क्लिक न करें और कभी भी OTP, UPI PIN या पासवर्ड साझा न करें।',
  };
}

function buildEnglishPayload(input: ExplainerInput): AiExplanationPayload {
  const topSignal = input.signals[0];
  const quotes = input.signals.map((s) => s.matchedQuote).slice(0, 4);
  const verdictHead: Readonly<Record<RiskVerdict, string>> = {
    HIGH_RISK: `High scam risk (${String(input.riskScore)}/100): Strong phishing or fraud indicators detected.`,
    SUSPICIOUS: `Suspicious (${String(input.riskScore)}/100): Pause and verify independently before acting.`,
    LIKELY_SAFE: `Low deterministic risk (${String(input.riskScore)}/100): No common scam patterns triggered.`,
  };
  return {
    headlineSummary: verdictHead[input.verdict],
    plainLanguageWhy: topSignal
      ? `${topSignal.explanation} Flagged phrase: "${topSignal.matchedQuote}".`
      : 'No known phishing, fake-offer, or credential-harvesting patterns matched. Still confirm important requests inside the official app.',
    manipulationSummary:
      input.signals.length > 0
        ? `Detected pressure tactics: ${input.signals.map((s) => s.tactic.replace('_', ' ')).join(', ')}.`
        : 'No psychological urgency, coercion, or deception signals detected.',
    verifiedQuotes: quotes,
    familyShareTip:
      'Family alert: Never tap unverified links or enter a UPI PIN/OTP to receive money or update KYC.',
  };
}

/** Fallback ThreatExplainerPort implementation guaranteeing zero service downtime. */
export class FallbackExplainerProvider implements ThreatExplainerPort {
  /** Indicate whether live AI is configured (always false for deterministic fallback). */
  public isLiveConfigured(): boolean {
    return false;
  }

  /** Generate a deterministic, bilingual forensic explanation from engine signals. */
  public explain(input: ExplainerInput): Promise<ExplainerResult> {
    const payload =
      input.request.locale === 'hi' ? buildHindiPayload(input) : buildEnglishPayload(input);
    return Promise.resolve({
      payload,
      source: 'deterministic-fallback',
      modelUsed: 'deterministic-rules-v1',
      cacheHit: false,
    });
  }
}
