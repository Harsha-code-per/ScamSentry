/**
 * Bespoke SVG URL Anatomy diagram breaking down scheme, deceptive subdomain, registrable domain, and TLD.
 * Helps non-technical users visually locate the true owner of any web link.
 * Collaborators: src/client/pages/UrlInspectorPage.tsx
 * Governs: ACCESSIBILITY.md › Non-Color Visual Explanations
 */
import type { JSX } from 'react';
import type { InspectUrlResponse } from '../../../shared/types/contracts.js';

function AnatomySegment(props: {
  readonly x: number;
  readonly width: number;
  readonly fill: string;
  readonly stroke: string;
  readonly labelColor: string;
  readonly label: string;
  readonly value: string;
  readonly boldBorder?: boolean;
}): JSX.Element {
  return (
    <g>
      <rect
        x={props.x}
        y={14}
        width={props.width}
        height={58}
        rx={8}
        fill={props.fill}
        stroke={props.stroke}
        strokeWidth={props.boldBorder ? 2 : 1}
      />
      <text x={props.x + 12} y={36} fontSize={11} fill={props.labelColor} fontWeight={800}>
        {props.label}
      </text>
      <text x={props.x + 12} y={58} fontSize={13} fill="#111827" fontWeight={700}>
        {props.value}
      </text>
    </g>
  );
}

const ANATOMY_BOXES = [
  {
    key: 'schemeLabel' as const,
    x: 4,
    w: 110,
    fill: '#f1efe9',
    stroke: '#c4bdb0',
    color: '#4b5563',
    label: 'PROTOCOL',
    bold: false,
  },
  {
    key: 'subdomainLabel' as const,
    x: 124,
    w: 165,
    fill: '#fffbeb',
    stroke: '#fde68a',
    color: '#92400e',
    label: 'SUBDOMAIN (SPOOFABLE)',
    bold: false,
  },
  {
    key: 'registrableDomain' as const,
    x: 299,
    w: 215,
    fill: '#f0fdfa',
    stroke: '#0f766e',
    color: '#0f766e',
    label: 'REAL OWNER DOMAIN',
    bold: true,
  },
  {
    key: 'tldLabel' as const,
    x: 524,
    w: 112,
    fill: '#f1efe9',
    stroke: '#c4bdb0',
    color: '#4b5563',
    label: 'SUFFIX (TLD)',
    bold: false,
  },
];

/** Render an accessible SVG diagram illustrating the parsed URL components. */
export function UrlAnatomySvg({
  response,
}: {
  readonly response: InspectUrlResponse;
}): JSX.Element {
  const { anatomy, finding } = response;
  const isDanger = finding.verdict === 'HIGH_RISK';

  return (
    <div style={{ marginTop: '0.75rem' }}>
      <svg
        viewBox="0 0 640 84"
        width="100%"
        role="img"
        aria-label={`URL anatomy: scheme ${anatomy.schemeLabel}, subdomain ${anatomy.subdomainLabel}, real registrable domain ${anatomy.registrableDomain}, top-level domain ${anatomy.tldLabel}`}
      >
        {ANATOMY_BOXES.map((box) => {
          const dangerOwner = isDanger && box.key === 'registrableDomain';
          return (
            <AnatomySegment
              key={box.label}
              x={box.x}
              width={box.w}
              fill={dangerOwner ? '#fef2f2' : box.fill}
              stroke={dangerOwner ? '#b91c1c' : box.stroke}
              labelColor={dangerOwner ? '#b91c1c' : box.color}
              label={box.label}
              value={anatomy[box.key]}
              boldBorder={box.bold}
            />
          );
        })}
      </svg>
      <p className="muted-caption" style={{ margin: '0.35rem 0 0' }}>
        Always verify the bold REAL OWNER DOMAIN right before the first slash—scammers put trusted
        brand names in the subdomain.
      </p>
    </div>
  );
}
