/**
 * Custom geometric ScamSentry shield SVG emblem rendered inline with zero network requests.
 * Collaborators: LandingPage.tsx, WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Decorative Iconography
 */
import type { JSX } from 'react';

/** Props for BrandLogo SVG emblem. */
export interface BrandLogoProps {
  readonly size?: number;
}

/** Render the ScamSentry shield crest SVG. */
export function BrandLogo({ size = 28 }: BrandLogoProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 4L10 13V30C10 44.5 19.6 57.2 32 60C44.4 57.2 54 44.5 54 30V13L32 4Z"
        fill="#1E1B4B"
        stroke="#B45309"
        strokeWidth="3.5"
      />
      <path
        d="M22 32L29 39L43 24"
        stroke="#FAF8F4"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
