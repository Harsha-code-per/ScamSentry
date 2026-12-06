import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../src/server/app.js';
import { createLogger } from '../../../src/server/lib/logger.js';
import { MemoryTelemetryRepository } from '../../../src/server/services/repository/memory-repo.js';
import type { ThreatExplainerPort } from '../../../src/server/types/ports.js';

describe('server middleware edge paths', () => {
  it('permits configured allowedOrigins, handles X-Forwarded-For, serves static SPA, and masks 500 errors', async () => {
    const throwingExplainer: ThreatExplainerPort = {
      isLiveConfigured: () => false,
      explain: () => Promise.reject(new Error('sensitive internal detail')),
    };
    const tmpDist = mkdtempSync(path.join(os.tmpdir(), 'scamsentry-dist-'));
    try {
      writeFileSync(
        path.join(tmpDist, 'index.html'),
        '<!doctype html><html><body>OK</body></html>',
      );
      const app = createApp({
        explainer: throwingExplainer,
        telemetry: new MemoryTelemetryRepository(),
        logger: createLogger('error'),
        allowedOrigins: ['https://trusted.example'],
        clientDistDir: tmpDist,
        rateLimit: { maxRequests: 5, windowMs: 60_000 },
      });

      const spa = await app.request('http://localhost/app/scanner');
      expect(spa.status).toBe(200);
      expect(await spa.text()).toContain('OK');

      const res = await app.request('http://localhost/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'localhost',
          Origin: 'https://trusted.example',
          'X-Forwarded-For': '10.0.0.1, 203.0.113.9',
        },
        body: JSON.stringify({ content: 'Suspicious bank verification message' }),
      });
      expect(res.status).toBe(500);
      const json = (await res.json()) as { error: { code: string; message: string } };
      expect(json.error.code).toBe('INTERNAL_ERROR');
      expect(json.error.message).not.toContain('sensitive internal detail');
    } finally {
      rmSync(tmpDist, { recursive: true, force: true });
    }
  });
});
