import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app.js';
import { BODY_LIMIT_BYTES } from '../../src/server/config/limits.js';
import { createLogger } from '../../src/server/lib/logger.js';
import { FallbackExplainerProvider } from '../../src/server/services/ai/fallback-provider.js';
import { MemoryTelemetryRepository } from '../../src/server/services/repository/memory-repo.js';

function buildTestApp(maxRequests = 40) {
  return createApp({
    explainer: new FallbackExplainerProvider(),
    telemetry: new MemoryTelemetryRepository(),
    logger: createLogger('error'),
    rateLimit: { maxRequests, windowMs: 60_000 },
  });
}

describe('HTTP core endpoints', () => {
  it('returns 200 and hardened security headers across API endpoints', async () => {
    const app = buildTestApp();
    const health = await app.request('http://localhost/api/health');
    expect(health.status).toBe(200);
    expect(health.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(health.headers.get('x-content-type-options')).toBe('nosniff');
    expect(health.headers.get('x-frame-options')).toBe('DENY');

    const analyze = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Host: 'localhost',
        Origin: 'http://localhost',
      },
      body: JSON.stringify({
        content: 'Urgent SBI KYC blocked within 2 hours at http://sbi-kyc.xyz share OTP.',
        audience: 'elder_family',
        exposure: 'sent_money',
        locale: 'en',
      }),
    });
    expect(analyze.status).toBe(200);
    const analyzeJson = (await analyze.json()) as { verdict: string; actionPlan: { id: string }[] };
    expect(analyzeJson.verdict).toBe('HIGH_RISK');
    expect(analyzeJson.actionPlan[0]?.id).toBe('freeze-1930');

    const urlRes = await app.request('http://localhost/api/inspect-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://sbi.login.xyz/kyc', locale: 'en' }),
    });
    expect(urlRes.status).toBe(200);
    expect((await app.request('http://localhost/api/prevention/drills?locale=hi')).status).toBe(
      200,
    );
    expect((await app.request('http://localhost/api/prevention/telemetry')).status).toBe(200);
  });
});

describe('HTTP security boundaries', () => {
  it('enforces 403 cross-site refusal, 400 validation, 404 not found, 413 body limit, and 429 rate limit', async () => {
    const app = buildTestApp(4);

    const crossOrigin = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: {
        Host: 'localhost',
        Origin: 'https://evil.example',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content: 'hello world test message' }),
    });
    expect(crossOrigin.status).toBe(403);

    const malformedOrigin = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: {
        Host: 'localhost',
        Origin: 'not-a-valid-origin',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content: 'hello world test message' }),
    });
    expect(malformedOrigin.status).toBe(403);

    const badJson = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid',
    });
    expect(badJson.status).toBe(400);

    const invalidSchema = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'short' }),
    });
    expect(invalidSchema.status).toBe(400);

    const tooLarge = await app.request('http://localhost/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'x'.repeat(BODY_LIMIT_BYTES + 100) }),
    });
    expect(tooLarge.status).toBe(413);
    expect((await app.request('http://localhost/api/unknown')).status).toBe(404);
    expect((await app.request('http://localhost/api/health')).status).toBe(429);
  });
});
