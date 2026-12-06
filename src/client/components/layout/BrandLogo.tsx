/**
 * Custom geometric layered shield emblem for ScamSentry in deep forest-slate and sage ink.
 * Collaborators: LandingPage.tsx, WorkspaceNav.tsx, WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Decorative Iconography
 */
import type { JSX } from 'react';

/** Props for BrandLogo SVG emblem. */
export interface BrandLogoProps {
  readonly size?: number;
}

/** Render the ScamSentry layered geometric shield mark. */
export function BrandLogo({ size = 28 }: BrandLogoProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="20" y="10" width="32" height="44" rx="10" fill="#A7C4B5" />
      <rect x="14" y="12" width="32" height="44" rx="10" fill="#2A6F5B" />
      <path
        d="M24 14L8 21V34C8 46.5 15.2 55.8 24 58C32.8 55.8 40 46.5 40 34V21L24 14Z"
        fill="#0C201B"
      />
      <path
        d="M17.5 35.5L22.2 40.2L31 30.5"
        stroke="#FBFBF6"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
