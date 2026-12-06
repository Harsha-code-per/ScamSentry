/**
 * Hook encapsulating Threat Scanner form state, validation, API submission, and preset loading.
 * Uses AsyncState discriminated union so loading, result, and error states never conflict.
 * Collaborators: src/client/pages/ScannerPage.tsx, src/client/lib/api-client.ts
 * Governs: CODE_QUALITY.md › State Machine Pattern, ACCESSIBILITY.md › Form Validation
 */
import { useState } from 'react';
import type {
  AnalyzeThreatResponse,
  AudienceRole,
  ExposureStage,
  Locale,
  ThreatChannel,
} from '../../shared/types/contracts.js';
import type { ThreatPreset } from '../config/presets.js';
import { analyzeThreatApi } from '../lib/api-client.js';
import type { AsyncState } from '../types/ui-state.js';

const MIN_CONTENT_LEN = 8;

/** Form values held by the Threat Scanner workbench. */
export interface ScannerFormState {
  readonly content: string;
  readonly claimedSenderOrUrl: string;
  readonly channel: ThreatChannel;
  readonly audience: AudienceRole;
  readonly exposure: ExposureStage;
}

const INITIAL_FORM: ScannerFormState = {
  content: '',
  claimedSenderOrUrl: '',
  channel: 'auto',
  audience: 'self',
  exposure: 'not_clicked',
};

function getMinLenError(locale: Locale): string {
  return locale === 'hi'
    ? 'कृपया जांच के लिए कम से कम 8 अक्षरों का संदेश या लिंक दर्ज करें।'
    : 'Enter at least 8 characters of message, email, offer, or link text.';
}

async function runThreatAnalysisRequest(
  form: ScannerFormState,
  locale: Locale,
  setResultState: (state: AsyncState<AnalyzeThreatResponse>) => void,
): Promise<boolean> {
  setResultState({ status: 'loading' });
  try {
    const data = await analyzeThreatApi({ ...form, content: form.content.trim(), locale });
    setResultState({ status: 'done', data });
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze threat right now.';
    setResultState({ status: 'error', message });
    return false;
  }
}

/** Controller hook for the Threat Scanner workbench. */
export function useThreatScanner(locale: Locale) {
  const [form, setForm] = useState<ScannerFormState>(INITIAL_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [resultState, setResultState] = useState<AsyncState<AnalyzeThreatResponse>>({
    status: 'idle',
  });

  const updateField = <K extends keyof ScannerFormState>(k: K, v: ScannerFormState[K]): void => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (k === 'content') setValidationError(null);
  };
  const applyPreset = (preset: ThreatPreset): void => {
    setForm((p) => ({
      ...p,
      content: preset.content,
      claimedSenderOrUrl: preset.claimedSenderOrUrl,
      channel: preset.channel,
    }));
    setValidationError(null);
  };
  const submitAnalysis = (): Promise<boolean> => {
    if (form.content.trim().length < MIN_CONTENT_LEN) {
      setValidationError(getMinLenError(locale));
      return Promise.resolve(false);
    }
    setValidationError(null);
    return runThreatAnalysisRequest(form, locale, setResultState);
  };
  return { form, validationError, resultState, updateField, applyPreset, submitAnalysis };
}
