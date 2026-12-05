# DESIGN.md — Keno Design System

## 1. Brand Feel & Positioning

- **Product**: **Keno** — *"La pause qui vous protège."* · *"Un doute ? Vérifiez avant d'agir."*
- **Visual Identity**: A **blue circle** (protection and AI) and a **bright yellow dot** (the alert signal and the pause that makes you think). Paired with the trimmed `AI Keno` mark in `/public/logos/keno.png`.
- **Style**: Dark-first premium fintech (deep navy `#070B1A`, layered glass surfaces, soft radial aurora and controlled blur), with a fully tuned light mode.
- **Principles**:
  - One big idea per section, generous breathing room, high contrast readable from the back of a jury room.
  - **Pause over panic**: the bright yellow dot acts as a scroll-progress cue and the visual metaphor for pausing before acting.
  - Zero clip-art, zero stock photos, zero hooded hackers, zero invented stats.

---

## 2. Color Tokens (CSS Variables)

All components consume semantic CSS variables. **Never hardcode raw hex/rgb values in components.**

```css
:root {
  /* Light Mode (Tuned) */
  --bg: #F5F7FF;
  --surface: #FFFFFF;
  --card: #FFFFFF;
  --ink: #0A1024;
  --border: rgba(10, 16, 36, 0.10);
  --text: #0A1024;
  --muted: #4C567A;

  /* Glass Surface — Light */
  --glass-bg: rgba(255, 255, 255, 0.78);
  --glass-border: rgba(10, 16, 36, 0.10);
  --glass-highlight: rgba(255, 255, 255, 0.90);

  /* Brand Tokens (Keno Blue from logo + Keno Yellow pause dot) */
  --keno-blue: #2563EB;
  --keno-blue-deep: #3113A4;
  --keno-blue-hover: #1D4ED8;
  --keno-blue-soft: rgba(37, 99, 235, 0.12);
  --keno-yellow: #FFD21F;
  --keno-yellow-soft: rgba(255, 210, 31, 0.18);

  /* Semantic Risk Palette ONLY (SAFE / SUSPICIOUS / DANGEROUS) */
  --safe: #16A34A;
  --safe-soft: rgba(22, 163, 74, 0.12);
  --suspicious: #F97316;
  --suspicious-soft: rgba(249, 115, 22, 0.14);
  --dangerous: #EF4444;
  --dangerous-soft: rgba(239, 68, 68, 0.13);

  --focus-ring: #2563EB;
}

.dark {
  /* Dark-First Marketing & Navy Fintech Surfaces */
  --bg: #070B1A;
  --surface: #0D1430;
  --card: #111A3A;
  --ink: #0A1024;
  --border: rgba(245, 247, 255, 0.11);
  --text: #F5F7FF;
  --muted: #9AA4C7;

  /* Glass Surface — Dark */
  --glass-bg: rgba(13, 20, 48, 0.72);
  --glass-border: rgba(245, 247, 255, 0.12);
  --glass-highlight: rgba(255, 255, 255, 0.08);

  --keno-blue: #3B82F6;
  --keno-blue-deep: #4324F5;
  --keno-blue-hover: #60A5FA;
  --keno-blue-soft: rgba(59, 130, 246, 0.18);
  --keno-yellow: #FFD21F;
  --keno-yellow-soft: rgba(255, 210, 31, 0.18);

  --safe: #22C55E;
  --safe-soft: rgba(34, 197, 94, 0.18);
  --suspicious: #F97316;
  --suspicious-soft: rgba(249, 115, 22, 0.20);
  --dangerous: #EF4444;
  --dangerous-soft: rgba(239, 68, 68, 0.20);

  --focus-ring: #FFD21F;
}
```

### Strict Semantic Color Rule
- **Brand Yellow (`--keno-yellow`, `#FFD21F`)** is reserved exclusively for the **pause signal** (the Keno dot, Pause card beacon, scroll-progress dot, and brand headline accent). **Never use `--keno-yellow` as a risk level color.**
- **Risk colors are used ONLY for risk**:
  - **GREEN (`--safe`)** = *Sécurisé* / Safe.
  - **ORANGE (`--suspicious`, `#F97316`)** = *Suspect* / Suspicious.
  - **RED (`--dangerous`, `#EF4444`)** = *Dangereux* / Dangerous.
- **Non-color encoding**: Always pair risk color with a `lucide-react` icon (`ShieldCheck`, `AlertTriangle`, `ShieldAlert`) and explicit localized label (`Sécurisé` / `Suspect` / `Dangereux`).

---

## 3. Typography

- **Headings (FR / EN)**: `"Plus Jakarta Sans"` (`700` / `800`, `--font-heading`, tight tracking `-0.03em`). Highlight **one key word per display/section title** in a `--keno-blue` → `--keno-yellow` gradient (`<GradientText>`).
- **Body & UI (FR / EN)**: `"Inter"` (`400` / `500` / `600`, `--font-sans`). Minimum **`16px` (`1rem`)** body size on mobile.
- **Arabic (AR)**: `"Cairo"` (`400` / `600` / `700`, `--font-arabic`), zero negative letter-spacing, `+0.08` line-height boost.
- **Numbers / Codes / Balances**: `font-variant-numeric: tabular-nums`.
- **Senior Profile Scaling**: When `user.profile === "SENIOR"` or `textScale > 1`, apply `1.20×` font scaling (`--text-scale: 1.2`) and enlarged alert targets.

---

## 4. Blur, Aurora & Radial Effects (Signature Look + Guardrails)

### Signature Visual Recipe
1. **AuroraBackground**: 3 stacked CSS `radial-gradient` layers (Keno blue top-left, deep indigo center, faint yellow bottom-right) + 2–3 static blurred orbs (`blur(90px)`) drifting slowly via `transform` only + subtle SVG noise grain (`opacity: 0.04`) + fading grid masked by a radial mask.
2. **GlassCard & SpotlightCard**: `backdrop-filter: blur(16px)`, `5–8%` white fill in dark mode (or `--glass-bg` in light mode), `1px` translucent border, `1px` inset top highlight, soft colored shadow; bento `SpotlightCard` tracks `--mx`/`--my` via `requestAnimationFrame` for a subtle radial spotlight.
3. **Border Beam & Pause Glow**: Subtle animated conic border beam on primary hero CTA; soft radial glow behind `PhoneFrame` and on the yellow pause dot.
4. **Pause Dim/Blur**: When **Keno Pause** or a high-risk **Keno Call** alert triggers, the underlying interface dims and blurs behind the focused `PauseCard`.

### Strict Performance Guardrails
- **At most 4 blurred layers visible at once** in any viewport.
- **Blur only on static layers** promoted to their own compositor layer (`will-change: transform` only on slow-drifting orbs; **never animate `blur()` or `backdrop-filter`** — animate only `transform` and `opacity`).
- **`@supports not (backdrop-filter: blur(1px))` fallback** with solid translucent `--glass-bg`.
- **Small screens (`< 640px`)**: reduce orb count/size and disable cursor spotlight.
- **`prefers-reduced-motion: reduce` & `prefers-reduced-transparency: reduce`**: disable orb drift, border beam, and heavy translucency.
- **Targets**: `CLS = 0`, `LCP < 2.5s` on mobile, Lighthouse Performance ≥ 90 even on Slow 4G + 4× CPU throttling.

---

## 5. Core Shared Components

1. **`KenoMark`**: Animated SVG (blue protection circle + bright yellow pulsing/orbiting pause dot) + wordmark variant pairing `/logos/keno.png`.
2. **`PhoneFrame`**: Realistic smartphone mockup (`rounded-[36px]`, Dynamic Island/notch, status bar, `300–360px` width) with radial glow behind it.
3. **`GlassCard` / `SpotlightCard`**: Glassmorphic container with inset highlight and optional rAF cursor-follow radial spotlight.
4. **`PauseCard`**: Focused human-in-the-loop pause overlay card showing plain-language reason, adaptive countdown, `ReflexPanel`, and explicit user decision actions.
5. **`TrafficLight`**: Vertical/horizontal 3-lamp indicator (`Vert`, `Orange`, `Rouge`) with crisp state ring and `300ms` glow transition.
6. **`RiskBadge`**: Semantic pill pairing icon + `Sécurisé` / `Suspect` / `Dangereux` label (`>= 4.5:1` AA contrast).
7. **`ReflexPanel`**: 3-step card for **STOP → VÉRIFIER → SIGNALER**, official contact CTA (`OFFICIAL_BANK_CONTACT_URL`), and mandatory footer notice.
8. **`ClueChip`**: Highlighted signal pill explaining a single fraud clue in plain language (*Urgence*, *Domaine sosie*, *Demande d'OTP*).
9. **`StepTimeline`**: 3-step animated flow (*Recevoir → Analyser → Conseiller* / *Pause → Vérifier → Choisir*).
10. **`BeforeAfterSplit`**: Two-column comparison (*Sous pression* vs *Avec Keno*).
11. **`PersonaCard`**, **`CanvasGrid`**, **`SponsorLogos`**, **`Marquee`**, **`Reveal`**, **`Tilt`**, **`CountUp`**, **`GradientText`**, **`AuroraBackground`**.

---

## 6. Motion, Accessibility & RTL

- **Durations**: `300ms` to `600ms`, easing `[0.22, 1, 0.36, 1]`. No bounce or spin gimmicks.
- **Scroll & Smoothness**: Lenis smooth scroll (disabled for reduced motion), GSAP ScrollTrigger lazy-loaded, yellow dot scroll-progress indicator.
- **Accessibility**: WCAG AA contrast, visible `--focus-ring`, `>= 44px × 44px` touch targets, `aria-live="polite"` on verdicts, `role="alertdialog"` on Keno Pause / Keno Call alerts.
- **RTL (`ar`)**: Logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), `dir="ltr"` + `unicode-bidi: isolate` on URLs/IBANs/amounts, `rtl:rotate-180` on directional arrows only.
