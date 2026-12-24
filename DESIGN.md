# DESIGN.md — Material Design 3

The portfolio is built on **Material Design 3 (M3)** with expressive touches from **M3 Expressive**.
The analysis of the previous design and the research behind this direction live in
`.portfolio-redesign/material-redesign.md`.

## Foundations

Reference implementation: [material-components/material-web](https://github.com/material-components/material-web)
(Material Web). Token names and values follow its `tokens/` sources
(`--md-sys-color-*`, `--md-sys-typescale-*`, `--md-sys-shape-*`, `--md-ref-typeface-*`), and
component-level tokens (`--md-filled-button-*`, `--md-outlined-button-*`, …) are exposed for
theming. Expressive additions (brand extension colors, larger hero type) are layered on top.

- **Color** — Google-blue seed (`#0B57D0`) mapped onto full M3 roles: `primary`, `on-primary`,
  `primary-container`, `secondary(-container)`, `tertiary(-container)`, `surface` and the
  `surface-container-lowest…highest` ladder, `outline(-variant)`, `inverse-*`, `error-*`.
  An expressive brand extension (sky, mint, sun, coral) echoes the Google spectrum in
  decorative shapes and category markers. Light and dark are two mappings of the same roles
  (`.dark` class via `next-themes`).
- **Typography** — Roboto (variable) for display/headline/title/body, Roboto Mono for technical
  micro-labels, and **Material Symbols Rounded** for all UI icons. The M3 type scale is implemented
  as `.md-display-*`, `.md-headline-*`, `.md-title-*`, `.md-body-*`, `.md-label-*`.
- **Shape** — M3 corner scale: 4 / 8 / 12 / 16 / 28 / full. Buttons and chips-of-action are full
  pills; cards are 12; hero media and FAB-friendly surfaces 16–28; dialogs 28.
- **Elevation** — levels 0–5 as tonal surface steps plus soft shadows.
- **State layers** — hover 8%, focus 10%, pressed 10% of the foreground color, expressed with
  `color-mix()`.
- **Motion** — M3 easing (`standard`, `emphasized`, `expressive`) and duration tokens. Page
  changes use fade-through (90ms out / 210ms in, opacity only). The theme switch uses the View
  Transitions API for a radial reveal that grows from the toggle button. All interactive
  surfaces carry a pointer-origin ripple, navigation indicators spring between destinations,
  and buttons morph shape on press. The home hero staggers in (CSS keyframes, SSR-safe),
  stats count up in view, FABs spring in and out, card media zooms on hover, and dialogs
  scale in per the M3 dialog spec. Decorative hero shapes drift continuously (ambient
  motion). Reduced motion is honoured everywhere.

## Components

Top app bar (brand + theme only) · navigation rail (medium/expanded) · floating navigation
dock (compact) · icon buttons · filled, tonal, outlined, elevated and text buttons ·
extended/standard/small FABs · assist, tonal and status chips · filled, elevated and outlined
cards · stat cards · list items · outlined text fields with floating labels · basic dialogs
with scrim and focus trap, presented as a bottom sheet on compact widths · horizontal snap
carousel with indicator dots · timeline · snackbar (Sonner) · linear and circular progress
indicators · dividers · badges.

## Responsive model

- **Compact (<600px)** — floating navigation dock (5 destinations), single column, 16px page margin.
- **Medium (600–839px)** — navigation rail, two columns where content allows, 24px margin.
- **Expanded (840px+)** — navigation rail, multi-column grids, max content width 1280px.

## Accessibility

Semantic landmarks, skip link, visible 3px focus indicators, 44px minimum touch targets,
keyboard-operable dialogs with focus trapping/restoration, Escape handling, `aria-current` on
navigation, and full `prefers-reduced-motion` fallbacks.

## Content integrity

All factual content (name, roles, projects, certificates) comes from Contentful or existing
repository material. No invented employers, dates, metrics or credentials.
