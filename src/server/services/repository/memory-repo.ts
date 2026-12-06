/**
 * In-memory implementation of TelemetryRepositoryPort tracking anonymous aggregate counts only.
 * Never persists message bodies, URLs, or personally identifiable fields.
 * Collaborators: src/server/types/ports.ts, src/server/services/repository/json-file-repo.ts
 * Governs: SECURITY.md › Zero Personal Data Storage, CODE_QUALITY.md › Repository Pattern
 */
import type {
  RiskVerdict,
  TelemetrySummary,
  ThreatChannel,
} from '../../../shared/types/contracts.js';
import type { TelemetryRepositoryPort } from '../../types/ports.js';

/** In-memory anonymous aggregate counter repository. */
export class MemoryTelemetryRepository implements TelemetryRepositoryPort {
  private summary: TelemetrySummary = {
    totalScans: 0,
    highRiskCount: 0,
    suspiciousCount: 0,
    safeCount: 0,
    channelCounts: {},
  };

  /** Record one completed scan outcome into anonymous counters. */
  public recordScan(verdict: RiskVerdict, channel: ThreatChannel): Promise<void> {
    const prevCount = this.summary.channelCounts[channel] ?? 0;
    this.summary = {
      totalScans: this.summary.totalScans + 1,
      highRiskCount: this.summary.highRiskCount + (verdict === 'HIGH_RISK' ? 1 : 0),
      suspiciousCount: this.summary.suspiciousCount + (verdict === 'SUSPICIOUS' ? 1 : 0),
      safeCount: this.summary.safeCount + (verdict === 'LIKELY_SAFE' ? 1 : 0),
      channelCounts: { ...this.summary.channelCounts, [channel]: prevCount + 1 },
    };
    return Promise.resolve();
  }

  /** Return a snapshot of anonymous aggregate counters. */
  public getSummary(): Promise<TelemetrySummary> {
    return Promise.resolve({
      ...this.summary,
      channelCounts: { ...this.summary.channelCounts },
    });
  }
}
