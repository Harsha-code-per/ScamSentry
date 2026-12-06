/**
 * Hook managing active bilingual UI locale ('en' | 'hi') and syncing document.documentElement.lang.
 * Collaborators: src/client/App.tsx, src/client/config/labels.ts
 * Governs: ACCESSIBILITY.md › Document Language Synchronization
 */
import { useEffect, useState } from 'react';
import type { Locale } from '../../shared/types/contracts.js';

/** State and toggle handler for bilingual English / Hindi interface switching. */
export interface LocaleState {
  readonly locale: Locale;
  readonly toggleLocale: () => void;
}

/** Manage active interface locale and update <html lang>. */
export function useLocale(initial: Locale = 'en'): LocaleState {
  const [locale, setLocale] = useState<Locale>(initial);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const toggleLocale = (): void => {
    setLocale((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  return { locale, toggleLocale };
}
