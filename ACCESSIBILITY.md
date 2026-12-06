# Accessibility Engineering (WCAG 2.2 AA)

ScamSentry is designed for parents, elders, and first-time smartphone users as well as keyboard and screen-reader users.

## Built-In Accessibility Controls

- **Landmarks & Skip Link**: Every view uses `<header>`, `<main id="ws-main" tabIndex={-1}>` / `<main id="landing-main">`, `<footer>`, a single `<h1>` per screen, and a visible `.skip-link` on keyboard focus (`WorkspaceShell.tsx`, `LandingPage.tsx`).
- **Focus Management**: Route transitions move focus to `<main>`; completed threat analyses move focus to the verdict `<h2>` (`ThreatVerdictPanel.tsx`).
- **Native Semantic Controls**: Choice groups use `<fieldset>` + `<legend>` + `<input type="radio">` (`ThreatContextFieldsets.tsx`); actions use `<button>` and `<a>` with `≥ 44px` touch targets.
- **Accessible Forms & Error Summaries**: `noValidate` forms render a `role="alert"` linked error summary (`<a href="#threat-content-input">`), `aria-invalid`, and `aria-describedby` (`ThreatInputPanel.tsx`, `UrlInspectorPage.tsx`).
- **Never Color Alone**: Verdicts pair semantic badges with explicit text headings and `<meter>` elements; flagged quotes include visually hidden `.sr-only` context; charts/diagrams expose `role="img"` summaries.
- **Bilingual Latin + Devanagari Typography**: `useLocale` syncs `<html lang="en|hi">` (`use-locale.ts`), and self-hosted `@fontsource-variable/noto-sans` + `@fontsource-variable/noto-sans-devanagari` render at an `18px` base size with `1.55` line height.
- **Reduced Motion & Reflow**: `@media (prefers-reduced-motion: reduce)` halts keyframe motion (`base.css`), `overflow-x: clip` prevents horizontal zoom-out, and animated hero cards keep `opacity: 1` throughout so contrast stays AA/AAA on every frame.

## Automated Verification

`e2e/scamsentry.spec.ts` runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) and checks `scrollWidth <= innerWidth` across Desktop Chromium and Pixel 7 mobile viewports on every route and result state (**0 violations**).
