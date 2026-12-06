import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createLogger } from '../../../../src/server/lib/logger.js';
import { JsonFileTelemetryRepository } from '../../../../src/server/services/repository/json-file-repo.js';
import { MemoryTelemetryRepository } from '../../../../src/server/services/repository/memory-repo.js';

describe('TelemetryRepository implementations', () => {
  it('tracks anonymous aggregate counts in memory and JSON file without personal text', async () => {
    const mem = new MemoryTelemetryRepository();
    await mem.recordScan('HIGH_RISK', 'phishing_message');
    await mem.recordScan('LIKELY_SAFE', 'phishing_message');
    const memSummary = await mem.getSummary();
    expect(memSummary.totalScans).toBe(2);
    expect(memSummary.highRiskCount).toBe(1);
    expect(memSummary.safeCount).toBe(1);

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'scamsentry-test-'));
    try {
      const storePath = path.join(tmpDir, 'telemetry.json');
      const repo = new JsonFileTelemetryRepository(storePath, createLogger('error'));
      const initial = await repo.getSummary();
      expect(initial.totalScans).toBe(0);

      await repo.recordScan('SUSPICIOUS', 'fake_offer');
      const updated = await repo.getSummary();
      expect(updated.suspiciousCount).toBe(1);
      expect(updated.channelCounts.fake_offer).toBe(1);

      const rawFile = readFileSync(storePath, 'utf8');
      expect(rawFile).not.toContain('OTP');
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
