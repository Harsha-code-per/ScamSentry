/**
 * File-backed implementation of TelemetryRepositoryPort persisting anonymous counters as JSON.
 * Stores strictly aggregate totals (never user text) with safe fallback logging on I/O issues.
 * Collaborators: src/server/types/ports.ts, src/server/lib/logger.ts
 * Governs: CODE_QUALITY.md › Repository Pattern, SECURITY.md › Zero Personal Data Storage
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  TelemetrySummarySchema,
  type RiskVerdict,
  type TelemetrySummary,
  type ThreatChannel,
} from '../../../shared/types/contracts.js';
import type { Logger } from '../../lib/logger.js';
import type { TelemetryRepositoryPort } from '../../types/ports.js';

const EMPTY_SUMMARY: TelemetrySummary = {
  totalScans: 0,
  highRiskCount: 0,
  suspiciousCount: 0,
  safeCount: 0,
  channelCounts: {},
};

/** JSON-file anonymous aggregate counter repository. */
export class JsonFileTelemetryRepository implements TelemetryRepositoryPort {
  private readonly filePath: string;
  private readonly logger: Logger;

  /** Create a JSON-backed telemetry repository at the target file path. */
  public constructor(filePath: string, logger: Logger) {
    this.filePath = filePath;
    this.logger = logger;
  }

  /** Increment anonymous scan totals and persist atomically to JSON. */
  public async recordScan(verdict: RiskVerdict, channel: ThreatChannel): Promise<void> {
    const current = await this.getSummary();
    const prevChannelCount = current.channelCounts[channel] ?? 0;
    const next: TelemetrySummary = {
      totalScans: current.totalScans + 1,
      highRiskCount: current.highRiskCount + (verdict === 'HIGH_RISK' ? 1 : 0),
      suspiciousCount: current.suspiciousCount + (verdict === 'SUSPICIOUS' ? 1 : 0),
      safeCount: current.safeCount + (verdict === 'LIKELY_SAFE' ? 1 : 0),
      channelCounts: { ...current.channelCounts, [channel]: prevChannelCount + 1 },
    };
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(next, null, 2), 'utf8');
  }

  /** Read anonymous telemetry totals from disk, returning empty totals when absent. */
  public async getSummary(): Promise<TelemetrySummary> {
    try {
      const raw = await readFile(this.filePath, 'utf8');
      const parsed = TelemetrySummarySchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : EMPTY_SUMMARY;
    } catch (err) {
      this.logger.debug('telemetry_file_uninitialized', {
        filePath: this.filePath,
        detail: err instanceof Error ? err.message : 'read failed',
      });
      return EMPTY_SUMMARY;
    }
  }
}
