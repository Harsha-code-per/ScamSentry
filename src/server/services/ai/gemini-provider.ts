/**
 * Live Google Gemini AI adapter implementing ThreatExplainerPort with structured JSON output.
 * Enforces minimum SDK timeout, prompt-injection fencing, Zod re-validation, and verbatim quote checks.
 * Collaborators: src/server/config/ai-prompts.ts, src/server/lib/text.ts
 * Governs: SECURITY.md › Prompt Injection Defence, EFFICIENCY.md › Bounded AI Calls
 */
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  AiExplanationPayloadSchema,
  type AiExplanationPayload,
} from '../../../shared/types/contracts.js';
import { AI_EXPLAINER_SYSTEM_PROMPT, buildAnalysisPrompt } from '../../config/ai-prompts.js';
import {
  AI_MAX_OUTPUT_TOKENS,
  AI_REQUEST_TIMEOUT_MS,
  AI_TEMPERATURE,
} from '../../config/limits.js';
import type { Logger } from '../../lib/logger.js';
import { filterVerbatimQuotes } from '../../lib/text.js';
import type { ExplainerInput, ExplainerResult, ThreatExplainerPort } from '../../types/ports.js';

/** Minimal structural interface allowing deterministic unit tests with injected Gemini generators. */
export interface GeminiGenerateClient {
  generateJson(params: {
    readonly model: string;
    readonly systemInstruction: string;
    readonly prompt: string;
    readonly jsonSchema: Record<string, unknown>;
    readonly temperature: number;
    readonly maxOutputTokens: number;
    readonly timeoutMs: number;
  }): Promise<string>;
}

/** Build the default @google/genai client wrapper obeying SDK timeout floors. */
export function createGoogleGenAiClient(apiKey: string): GeminiGenerateClient {
  const sdk = new GoogleGenAI({ apiKey });
  return {
    async generateJson(params): Promise<string> {
      const response = await sdk.models.generateContent({
        model: params.model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseJsonSchema: params.jsonSchema,
          temperature: params.temperature,
          maxOutputTokens: params.maxOutputTokens,
          httpOptions: { timeout: params.timeoutMs },
        },
      });
      return response.text ?? '';
    },
  };
}

/** Single-model Gemini explainer adapter validating output against AiExplanationPayloadSchema. */
export class GeminiExplainerProvider implements ThreatExplainerPort {
  private readonly client: GeminiGenerateClient;
  private readonly model: string;
  private readonly logger: Logger;
  private readonly jsonSchema: Record<string, unknown>;

  /** Create a Gemini explainer pinned to a specific model identifier. */
  public constructor(client: GeminiGenerateClient, model: string, logger: Logger) {
    this.client = client;
    this.model = model;
    this.logger = logger;
    this.jsonSchema = z.toJSONSchema(AiExplanationPayloadSchema);
  }

  /** Report that this adapter targets a live Gemini model. */
  public isLiveConfigured(): boolean {
    return true;
  }

  /** Request and validate a structured scam explanation from Gemini. */
  public async explain(input: ExplainerInput): Promise<ExplainerResult> {
    const prompt = buildAnalysisPrompt({
      request: input.request,
      signals: input.signals,
      urlFindings: input.urlFindings,
      riskScore: input.riskScore,
    });
    const rawText = await this.client.generateJson({
      model: this.model,
      systemInstruction: AI_EXPLAINER_SYSTEM_PROMPT,
      prompt,
      jsonSchema: this.jsonSchema,
      temperature: AI_TEMPERATURE,
      maxOutputTokens: AI_MAX_OUTPUT_TOKENS,
      timeoutMs: AI_REQUEST_TIMEOUT_MS,
    });
    const parsed = this.parseAndGround(rawText, input.request.content);
    return {
      payload: parsed,
      source: 'gemini-ai',
      modelUsed: this.model,
      cacheHit: false,
    };
  }

  private parseAndGround(rawText: string, sourceContent: string): AiExplanationPayload {
    let jsonObj: unknown;
    try {
      jsonObj = JSON.parse(rawText);
    } catch (err) {
      this.logger.warn('gemini_invalid_json', { model: this.model, detail: String(err) });
      throw new Error('Gemini returned malformed JSON.');
    }
    const validated = AiExplanationPayloadSchema.safeParse(jsonObj);
    if (!validated.success) {
      this.logger.warn('gemini_schema_mismatch', {
        model: this.model,
        issues: validated.error.issues.length,
      });
      throw new Error('Gemini payload failed schema validation.');
    }
    const verifiedQuotes = [...filterVerbatimQuotes(validated.data.verifiedQuotes, sourceContent)];
    return { ...validated.data, verifiedQuotes };
  }
}
