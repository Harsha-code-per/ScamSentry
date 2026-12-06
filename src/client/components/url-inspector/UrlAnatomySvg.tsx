/**
 * Bespoke SVG URL Anatomy diagram breaking down scheme, deceptive subdomain, registrable domain, and TLD.
 * Helps non-technical users visually locate the true owner of any web link.
 * Collaborators: src/client/pages/UrlInspectorPage.tsx
 * Governs: ACCESSIBILITY.md › Non-Color Visual Explanations
 */
import type { JSX } from 'react';
import type { InspectUrlResponse } from '../../../shared/types/contracts.js';

/** Render an accessible SVG diagram illustrating the parsed URL components. */
export function UrlAnatomySvg({
  response,
}: {
  readonly response: InspectUrlResponse;
}): JSX.Element {
  const { anatomy, finding } = response;
  const isDanger = finding.verdict === 'HIGH_RISK';
  const domainColor = isDanger ? '#b91c1c' : '#0f766e';

  return (
    <svg
      viewBox="0 0 640 130"
      width="100%"
      role="img"
      aria-label={`URL anatomy: scheme ${anatomy.schemeLabel}, subdomain ${anatomy.subdomainLabel}, real registrable domain ${anatomy.registrableDomain}, top-level domain ${anatomy.tldLabel}`}
      style={{ marginTop: '0.75rem' }}
    >
      <rect x="4" y="14" width="110" height="58" rx="8" fill="#f1efe9" stroke="#c4bdb0" />
      <text x="16" y="36" fontSize="11" fill="#4b5563" fontWeight="700">
        PROTOCOL
      </text>
      <text x="16" y="58" fontSize="14" fill="#111827" fontWeight="800">
        {anatomy.schemeLabel}
      </text>

      <rect x="124" y="14" width="165" height="58" rx="8" fill="#fffbeb" stroke="#fde68a" />
      <text x="136" y="36" fontSize="11" fill="#92400e" fontWeight="700">
        SUBDOMAIN (SPOOFABLE)
      </text>
      <text x="136" y="58" fontSize="13" fill="#111827" fontWeight="700">
        {anatomy.subdomainLabel}
      </text>

      <rect
        x="299"
        y="14"
        width="215"
        height="58"
        rx="8"
        fill={isDanger ? '#fef2f2' : '#f0fdfa'}
        stroke={domainColor}
        strokeWidth="2"
      />
      <text x="311" y="36" fontSize="11" fill={domainColor} fontWeight="800">
        REAL OWNER DOMAIN
      </text>
      <text x="311" y="58" fontSize="14" fill="#111827" fontWeight="800">
        {anatomy.registrableDomain}
      </text>

      <rect x="524" y="14" width="112" height="58" rx="8" fill="#f1efe9" stroke="#c4bdb0" />
      <text x="536" y="36" fontSize="11" fill="#4b5563" fontWeight="700">
        SUFFIX (TLD)
      </text>
      <text x="536" y="58" fontSize="14" fill="#111827" fontWeight="800">
        {anatomy.tldLabel}
      </text>

      <text x="4" y="108" fontSize="12" fill="#4b5563">
        Always verify the bold REAL OWNER DOMAIN right before the first slash—scammers put trusted
        brand names in the subdomain.
      </text>
    </svg>
  );
}
