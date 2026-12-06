/**
 * Accessible Threat Scanner input form with 1-tap presets, context radio chip groups, and linked error summary.
 * Collaborators: src/client/hooks/use-threat-scanner.ts, src/client/config/presets.ts
 * Governs: ACCESSIBILITY.md › Forms, Fieldsets & Validation
 */
import type { JSX, SubmitEvent } from 'react';
import type {
  AudienceRole,
  ExposureStage,
  Locale,
  ThreatChannel,
} from '../../../shared/types/contracts.js';
import { UI_COPY } from '../../config/labels.js';
import { THREAT_PRESETS, type ThreatPreset } from '../../config/presets.js';
import type { ScannerFormState } from '../../hooks/use-threat-scanner.js';

interface OptionEntry<V extends string> {
  readonly value: V;
  readonly labelEn: string;
  readonly labelHi: string;
}

const CHANNEL_OPTIONS: readonly OptionEntry<ThreatChannel>[] = [
  { value: 'auto', labelEn: 'Auto-Detect', labelHi: 'स्वतः पहचान' },
  { value: 'phishing_message', labelEn: 'SMS / WhatsApp', labelHi: 'SMS / व्हाट्सऐप' },
  { value: 'fraudulent_website', labelEn: 'Website / URL', labelHi: 'वेबसाइट / लिंक' },
  { value: 'fake_offer', labelEn: 'Fake Offer / Job', labelHi: 'नकली ऑफर / नौकरी' },
  { value: 'suspicious_email', labelEn: 'Email', labelHi: 'ईमेल' },
  { value: 'social_engineering', labelEn: 'Call / Impersonation', labelHi: 'कॉल / झांसा' },
];

const AUDIENCE_OPTIONS: readonly OptionEntry<AudienceRole>[] = [
  { value: 'self', labelEn: 'Checking for myself', labelHi: 'अपने लिए जांच' },
  {
    value: 'elder_family',
    labelEn: 'Helping a parent / elder',
    labelHi: 'माता-पिता / बुज़ुर्ग की मदद',
  },
  { value: 'small_business', labelEn: 'Small business / team', labelHi: 'व्यवसाय / टीम' },
];

const EXPOSURE_OPTIONS: readonly OptionEntry<ExposureStage>[] = [
  { value: 'not_clicked', labelEn: 'Not clicked yet', labelHi: 'अभी क्लिक नहीं किया' },
  { value: 'clicked_link', labelEn: 'Opened the link', labelHi: 'लिंक खोल दिया' },
  { value: 'shared_credentials', labelEn: 'Shared OTP / PIN', labelHi: 'OTP / PIN बता दिया' },
  { value: 'sent_money', labelEn: 'Sent money / UPI', labelHi: 'पैसे / UPI भेज दिए' },
];

function RadioChipFieldset<V extends string>(props: {
  readonly legend: string;
  readonly name: string;
  readonly options: readonly OptionEntry<V>[];
  readonly selected: V;
  readonly locale: Locale;
  readonly onChange: (val: V) => void;
}): JSX.Element {
  return (
    <fieldset className="form-fieldset">
      <legend className="form-legend">{props.legend}</legend>
      <div className="chip-group">
        {props.options.map((opt) => {
          const inputId = `${props.name}-${opt.value}`;
          return (
            <div key={opt.value} className="radio-chip">
              <input
                type="radio"
                id={inputId}
                name={props.name}
                value={opt.value}
                checked={props.selected === opt.value}
                onChange={() => {
                  props.onChange(opt.value);
                }}
              />
              <label htmlFor={inputId}>{props.locale === 'hi' ? opt.labelHi : opt.labelEn}</label>
            </div>
          );
        })}
      </div>
    </fieldset>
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
          rows={5}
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
        <RadioChipFieldset
          legend={locale === 'hi' ? '1. सामग्री का प्रकार' : '1. Content type'}
          name="channel"
          options={CHANNEL_OPTIONS}
          selected={form.channel}
          locale={locale}
          onChange={(val) => {
            onFieldChange('channel', val);
          }}
        />
        <RadioChipFieldset
          legend={locale === 'hi' ? '2. यह जांच किसके लिए है?' : '2. Who is this check for?'}
          name="audience"
          options={AUDIENCE_OPTIONS}
          selected={form.audience}
          locale={locale}
          onChange={(val) => {
            onFieldChange('audience', val);
          }}
        />
        <RadioChipFieldset
          legend={locale === 'hi' ? '3. अब तक क्या हुआ है?' : '3. What has happened so far?'}
          name="exposure"
          options={EXPOSURE_OPTIONS}
          selected={form.exposure}
          locale={locale}
          onChange={(val) => {
            onFieldChange('exposure', val);
          }}
        />
        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? copy.analyzingBtn : copy.analyzeBtn}
        </button>
      </form>
    </section>
  );
}
