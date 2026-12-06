/**
 * Hook managing standalone URL Forensic Inspector state and submissions.
 * Collaborators: src/client/pages/UrlInspectorPage.tsx, src/client/lib/api-client.ts
 * Governs: CODE_QUALITY.md › State Machine Pattern
 */
import { useState } from 'react';
import type { InspectUrlResponse, Locale } from '../../shared/types/contracts.js';
import { inspectUrlApi } from '../lib/api-client.js';
import type { AsyncState } from '../types/ui-state.js';

async function executeUrlInspect(
  params: { readonly url: string; readonly claimedBrand: string; readonly locale: Locale },
  setState: (next: AsyncState<InspectUrlResponse>) => void,
): Promise<boolean> {
  setState({ status: 'loading' });
  try {
    const data = await inspectUrlApi(params);
    setState({ status: 'done', data });
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to inspect URL right now.';
    setState({ status: 'error', message });
    return false;
  }
}

/** Controller hook for the URL Forensics page. */
export function useUrlInspector(locale: Locale) {
  const [urlInput, setUrlInput] = useState('https://sbi-kyc-update.xyz/login');
  const [claimedBrand, setClaimedBrand] = useState('SBI Bank');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [state, setState] = useState<AsyncState<InspectUrlResponse>>({ status: 'idle' });

  const runInspection = (overrideUrl?: string): Promise<boolean> => {
    const targetUrl = (overrideUrl ?? urlInput).trim();
    if (targetUrl.length < 4) {
      setValidationError(
        locale === 'hi'
          ? 'कृपया कम से कम 4 अक्षरों का वेब लिंक या डोमेन दर्ज करें।'
          : 'Enter at least 4 characters of a URL or domain name.',
      );
      return Promise.resolve(false);
    }
    setValidationError(null);
    return executeUrlInspect({ url: targetUrl, claimedBrand, locale }, setState);
  };

  return {
    urlInput,
    setUrlInput,
    claimedBrand,
    setClaimedBrand,
    validationError,
    state,
    runInspection,
  };
}
