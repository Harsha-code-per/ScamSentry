/**
 * Browser entry point loading self-hosted fonts, CSS design system, and mounting React root.
 * Zero third-party font CDNs ensures offline resilience and strict CSP compliance.
 * Collaborators: src/client/App.tsx, src/client/styles/*
 * Governs: SECURITY.md › Self-Hosted Assets, EFFICIENCY.md › Font Subsetting
 */
import '@fontsource-variable/noto-sans';
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/workspace.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
