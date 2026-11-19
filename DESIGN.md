# DESIGN.md — Home Restyle (Cinematic / "Focal")

## Phase 0: Brief
- **Subject**: Gabriel Nathanael Purba — Full Stack Developer based in Indonesia.
- **Audience**: recruiters, potential clients/collaborators, peers.
- **Scope**: total restyle of **home/landing (`/`)** with global layout/CSS replaced (other routes may break). **No trace of any previous style/design**.
- **Theme**: light, cinematic, immersive.
- **Experience model**: **flowing scroll-driven storytelling (tanpa snap keras)** as a scrubbed timeline (Lenis ↔ GSAP ticker). Pinned sequences, layered depth/parallax, directional entrances (left/right/top/bottom) choreographed to scroll progress, **clip-path/mask & scale** scene transitions/overlaps, **kinetic typography** (split) tied to scroll, subtle **velocity/atmosphere** response, and a lightweight **WebGL (OGL)** atmosphere layer with DOM/reduced-motion fallbacks.
- **Content/data**: Contentful integrations. Tampilkan **gambar project dan gambar sertifikat** (min. 1 each), **`object-fit: contain`**. **Tanpa singkatan "GNP"**. No invented credentials/metrics/screenshots.
- **Constraints**: Next.js App Router, light theme first, rombak total, `prefers-reduced-motion` without pin/parallax/scrub (content fully visible).

## Phase 1: Concept — "Focal"
- **Idea**: the portfolio is a **continuous focal journey** — layers of craft sweep in from every edge and resolve into clarity as the scroll moves the plane of focus.
- **Metaphor**: camera optics in a luminous gallery (aperture, depth of field, light resolving through glass).
- **Signature**: a **pinned, scrubbed aperture sequence** where masked panels and image planes sweep in from left/right/top/bottom, display type splits and locks into focus with scroll progress, and scale/clip-path reveals create depth — over a living WebGL light atmosphere.
- **Emotion**: immersive clarity, precision, quiet confidence.
- **Motion verb**: **sweep, focus, resolve**.
- **Screenshot**: a full-bleed luminous frame mid-scroll — oversized split type resolving into focus while a project image slides in behind a soft aperture mask, layered depth and teal light.

## Phase 2: Art Direction (light, cinematic)
- **Palette** (named roles):
  - `--bg` `#F6F4EE` (luminous paper ground)
  - `--surface` `#ECE7DC` (warm plane)
  - `--ink` `#141311` (graphite focus)
  - `--muted` `#5E5A53` (secondary, AA on bg)
  - `--line` `rgba(20,19,17,0.12)` (hairline)
  - `--accent` `#0E7C7B` (teal lens)
  - `--accent-soft` `#D9ECEA` (tinted light)
  - `--flare` `#B45309` (warm flare, sparse)
  - `--glow` `rgba(14,124,123,0.12)` (atmospheric wash)
- **Type**:
  - Display: **Bricolage Grotesque** (Google, variable) — expressive, cinematic headlines; negative tracking at large sizes.
  - Body/UI: **Instrument Sans** (Google) — clear, modern reading.
  - Fluid scale, body 16–18px ~1.6 leading.
- **Layout & Rhythm**: flowing vertical scenes (no snap) with 1–2 pinned scrubbed stages for depth; generous purposeful spacing, layered foreground/mid/background, full-bleed atmosphere + contained content frames.
- **Shape & Motion**:
  - Radius 14px / 999px pills. One easing family (expo/power3) + linear scrub.
  - Directional choreography L/R/T/B per element, parallax depth, clip-path/mask reveals, scale/blur-to-focus, velocity-reactive nuance. WebGL (OGL) fixed atmosphere (caustics/grain) responds to scroll/velocity/time; off under reduced motion/no GL.
  - **Reduced motion**: no Lenis, no pin/scrub/parallax/WebGL theatrics, no blur; content & images fully visible.

## Scene Plan (flowing, pinned moments)
1. **Aperture / Opening (pinned, signature)** — scrubbed focal passage: layered planes and headline split sweep/focus in from four directions through clip masks over WebGL atmosphere.
2. **Selected Work (flowing, scrubbed)** — 2 project frames from Contentful (`object-contain`) with directional clip-wipe entrances, parallax depth, and clear scene transition.
3. **Credentials (flowing, scrubbed)** — 2 certificates from Contentful (`object-contain`) revealed as masked proof panels with alternating directional motion.
4. **Profile & Close (flowing)** — human/craft resolve and contact CTA/links; calm cinematic finish.

(Counts chosen for full, natural composition; images framed, not cropped.)
