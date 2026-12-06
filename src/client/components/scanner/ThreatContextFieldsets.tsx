/**
 * Radio-chip context fieldsets (channel, audience, and exposure stage) for ThreatInputPanel.
 * Collaborators: src/client/components/scanner/ThreatInputPanel.tsx
 * Governs: ACCESSIBILITY.md › Fieldsets & Native Radio Controls
 */
import type { JSX } from 'react';
import type {
  AudienceRole,
  ExposureStage,
  Locale,
  ThreatChannel,
} from '../../../shared/types/contracts.js';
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

/** Render the three context radio chip groups shaping scam assessment and recovery guidance. */
export function ThreatContextFieldsets({
  locale,
  form,
  onFieldChange,
}: {
  readonly locale: Locale;
  readonly form: ScannerFormState;
  readonly onFieldChange: <K extends keyof ScannerFormState>(k: K, v: ScannerFormState[K]) => void;
}): JSX.Element {
  return (
    <>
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
    </>
  );
}
