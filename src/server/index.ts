/**
 * Composition Root: the sole module reading runtime environment variables and starting the HTTP server.
 * Wires concrete Gemini providers, fallback chain, LRU cache, telemetry repository, and Hono app.
 * Collaborators: src/server/app.ts, src/server/config/env.ts, src/server/services/*
 * Governs: CODE_QUALITY.md › Composition Root & Dependency Inversion
 */
import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { parseEnv, type AppEnv } from './config/env.js';
import { GEMINI_MODEL_CHAIN } from './config/limits.js';
import { createLogger, type Logger } from './lib/logger.js';
import { CachedExplainerProvider } from './services/ai/cached-provider.js';
import { FallbackExplainerProvider } from './services/ai/fallback-provider.js';
import { ResilientExplainerChain } from './services/ai/gemini-chain.js';
import { createGoogleGenAiClient, GeminiExplainerProvider } from './services/ai/gemini-provider.js';
import { JsonFileTelemetryRepository } from './services/repository/json-file-repo.js';
import { MemoryTelemetryRepository } from './services/repository/memory-repo.js';
import type { TelemetryRepositoryPort, ThreatExplainerPort } from './types/ports.js';

function buildExplainer(env: AppEnv, logger: Logger): ThreatExplainerPort {
  const fallback = new FallbackExplainerProvider();
  if (!env.GEMINI_API_KEY) {
    return new CachedExplainerProvider(fallback);
  }
  const client = createGoogleGenAiClient(env.GEMINI_API_KEY);
  const primaries = GEMINI_MODEL_CHAIN.map(
    (model) => new GeminiExplainerProvider(client, model, logger),
  );
  return new CachedExplainerProvider(new ResilientExplainerChain(primaries, fallback, logger));
}

function buildTelemetry(env: AppEnv, logger: Logger): TelemetryRepositoryPort {
  if (env.TELEMETRY_STORE_PATH) {
    return new JsonFileTelemetryRepository(env.TELEMETRY_STORE_PATH, logger);
  }
  return new MemoryTelemetryRepository();
}

const env = parseEnv(process.env);
const logger = createLogger(env.LOG_LEVEL);
const explainer = buildExplainer(env, logger);
const telemetry = buildTelemetry(env, logger);
const allowedOrigins = env.ALLOWED_ORIGINS
  ? env.ALLOWED_ORIGINS.split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  : [];

const app = createApp({ explainer, telemetry, logger, allowedOrigins });

serve({ fetch: app.fetch, port: env.PORT }, () => {
  logger.info('server_started', {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    aiLiveConfigured: explainer.isLiveConfigured(),
  });
});
