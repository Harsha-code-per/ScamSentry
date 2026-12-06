/**
 * Accessible Threat Scanner input form with 1-tap presets, context radio chip groups, and linked error summary.
 * Collaborators: ThreatContextFieldsets.tsx, src/client/hooks/use-threat-scanner.ts
 * Governs: ACCESSIBILITY.md › Forms, Fieldsets & Validation
 */
import type { JSX, SubmitEvent } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { THREAT_PRESETS, type ThreatPreset } from '../../config/presets.js';
import type { ScannerFormState } from '../../hooks/use-threat-scanner.js';
import { ThreatContextFieldsets } from './ThreatContextFieldsets.js';

function PresetButtonStrip({
  locale,
  onApplyPreset,
}: {
  readonly locale: Locale;
  readonly onApplyPreset: (preset: ThreatPreset) => void;
}): JSX.Element {
  return (
    <div>
      <p className="preset-row-label">
        {locale === 'hi' ? 'उदाहरण संदेश भरें:' : 'Try a realistic sample:'}
      </p>
      <div
        className="preset-strip"
        role="group"
        aria-label={locale === 'hi' ? 'उदाहरण चुनें' : 'Load sample message'}
      >
        {THREAT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="preset-chip"
            onClick={() => {
              onApplyPreset(preset);
            }}
          >
            {locale === 'hi' ? preset.labelHi : preset.labelEn}
          </button>
        ))}
      </div>
    </div>
  );
}

function ContentTextFields({
  locale,
  form,
  validationError,
  onFieldChange,
}: {
  readonly locale: Locale;
  readonly form: ScannerFormState;
  readonly validationError: string | null;
  readonly onFieldChange: <K extends keyof ScannerFormState>(k: K, v: ScannerFormState[K]) => void;
}): JSX.Element {
  return (
    <>
      <div className="field-group">
        <label className="field-label" htmlFor="threat-content-input">
          {locale === 'hi'
            ? 'संदिग्ध संदेश, ईमेल, ऑफर या लिंक पेस्ट करें'
            : 'Suspicious message, email, offer, or link'}
        </label>
        <textarea
          id="threat-content-input"
          className="field-textarea"
          rows={4}
          maxLength={4000}
          value={form.content}
          aria-invalid={validationError !== null}
          aria-describedby="threat-content-hint"
          onChange={(e) => {
            onFieldChange('content', e.target.value);
          }}
        />
        <p id="threat-content-hint" className="field-hint">
          {String(form.content.length)} / 4000{' '}
          {locale === 'hi' ? 'अक्षर • डेटा सेव नहीं होता' : 'characters • analyzed in-memory only'}
        </p>
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="threat-sender-input">
          {locale === 'hi'
            ? 'भेजने वाला नंबर / ईमेल / डोमेन (वैकल्पिक)'
            : 'Sender number, email, or website (optional)'}
        </label>
        <input
          id="threat-sender-input"
          type="text"
          className="field-input"
          maxLength={320}
          value={form.claimedSenderOrUrl}
          onChange={(e) => {
            onFieldChange('claimedSenderOrUrl', e.target.value);
          }}
        />
      </div>
    </>
  );
}

/** Props for ThreatInputPanel form component. */
export interface ThreatInputPanelProps {
  readonly locale: Locale;
  readonly form: ScannerFormState;
  readonly validationError: string | null;
  readonly isLoading: boolean;
  readonly onFieldChange: <K extends keyof ScannerFormState>(k: K, v: ScannerFormState[K]) => void;
  readonly onApplyPreset: (preset: ThreatPreset) => void;
  readonly onSubmit: () => void;
}

/** Render the Threat Scanner input panel with 1-tap examples and context controls. */
export function ThreatInputPanel(props: ThreatInputPanelProps): JSX.Element {
  const { locale, form, validationError, isLoading, onFieldChange, onApplyPreset, onSubmit } =
    props;
  const copy = UI_COPY[locale];

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section
      className="panel-card"
      aria-label={locale === 'hi' ? 'संदेश जांच फ़ॉर्म' : 'Threat input form'}
    >
      <PresetButtonStrip locale={locale} onApplyPreset={onApplyPreset} />
      {validationError && (
        <div className="error-summary" role="alert">
          <a href="#threat-content-input">{validationError}</a>
        </div>
      )}
      <form noValidate onSubmit={handleSubmit}>
        <ContentTextFields
          locale={locale}
          form={form}
          validationError={validationError}
          onFieldChange={onFieldChange}
        />
        <ThreatContextFieldsets locale={locale} form={form} onFieldChange={onFieldChange} />
        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? copy.analyzingBtn : copy.analyzeBtn}
        </button>
      </form>
    </section>
  );
}
