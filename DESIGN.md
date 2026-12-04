# DESIGN.md — Vigilance IA Design System

## 1. Brand Feel & Positioning

- **Product**: **Vigilance IA** — *"Un doute ? Vérifiez avant d'agir."*
- **Style**: Modern, clean, minimalist, premium fintech (like a flagship mobile banking app).
- **Principles**:
  - Generous whitespace, **ONE big idea per section**, strong visual grid, zero decorative clutter.
  - Light mode is the **default** (`#FAF7F2` warm off-white + `#FFFFFF` crisp cards); a carefully derived dark mode is supported via the theme toggle.
  - Designed to be readable from the back of a jury room: high contrast, bold focal keywords, concise copy (~25 words max per section outside the Business Model Canvas, Q&A, and limits/legal notices).

---

## 2. Color Tokens (CSS Variables)

All components consume semantic CSS variables. **Never hardcode hex/rgb values in components.**

```css
:root {
  /* Surfaces & Text — Light (Default) */
  --bg: #FAF7F2;
  --surface: #FFFFFF;
  --card: #FFFFFF;
  --border: rgba(43, 47, 54, 0.10);
  --text: #2B2F36;
  --muted: #5A6270;

  /* Glass Surface — Light */
  --glass-bg: rgba(250, 247, 242, 0.84);
  --glass-border: rgba(43, 47, 54, 0.10);

  /* Brand & AI Accents (Never use --brand on risk states) */
  --brand: #E8442E;
  --brand-hover: #D23824;
  --brand-soft: rgba(232, 68, 46, 0.10);
  --brand-gold: #F6B21B;
  --brand-gold-soft: rgba(246, 178, 27, 0.14);
  --brand-teal: #0F8B8D;
  --brand-teal-soft: rgba(15, 139, 141, 0.12);

  /* Semantic Risk Palette ONLY (Vert / Orange / Rouge) */
  --safe: #2E9E5B;
  --safe-soft: rgba(46, 158, 91, 0.12);
  --suspicious: #F28C28;
  --suspicious-soft: rgba(242, 140, 40, 0.14);
  --dangerous: #D62828;
  --dangerous-soft: rgba(214, 40, 40, 0.12);
  --info: #0F8B8D;
  --info-soft: rgba(15, 139, 141, 0.12);

  --focus-ring: #0F8B8D;
}

.dark {
  /* Surfaces & Text — Dark (Derived) */
  --bg: #12151B;
  --surface: #181C24;
  --card: #1F2530;
  --border: rgba(250, 247, 242, 0.10);
  --text: #FAF7F2;
  --muted: #A1AAB8;

  /* Glass Surface — Dark */
  --glass-bg: rgba(24, 28, 36, 0.84);
  --glass-border: rgba(250, 247, 242, 0.12);

  --brand-soft: rgba(232, 68, 46, 0.18);
  --brand-gold-soft: rgba(246, 178, 27, 0.18);
  --brand-teal-soft: rgba(15, 139, 141, 0.20);
  --safe-soft: rgba(46, 158, 91, 0.18);
  --suspicious-soft: rgba(242, 140, 40, 0.20);
  --dangerous-soft: rgba(214, 40, 40, 0.20);
  --info-soft: rgba(15, 139, 141, 0.20);
}
```

### Strict Semantic Color Rule
- **GREEN (`--safe`, `#2E9E5B`)** = *Sécurisé* / Safe.
- **ORANGE (`--suspicious`, `#F28C28`)** = *Suspect* / Suspicious.
- **RED (`--dangerous`, `#D62828`)** = *Dangereux* / Dangerous.
- Never use these three colors for decorative badges or unrelated stats.
- Never use `--brand` (`#E8442E`) to indicate a risk state.
- **Non-color encoding**: Always pair color with a `lucide-react` icon (`ShieldCheck`, `AlertTriangle`, `ShieldAlert`) and an explicit localized text label (`Sécurisé / Suspect / Dangereux`).

---

## 3. Typography

- **Headings (FR / EN)**: `"Montserrat"` (`700` / `800`, `--font-heading`). Highlight **one key word per display/section title** in `--brand` (`#E8442E`).
- **Body & UI (FR / EN)**: `"Open Sans"` (`400` / `600`, `--font-sans`). Minimum **`16px` (`1rem`)** body size on mobile for effortless legibility.
- **Arabic (AR)**: `"Cairo"` (`400` / `600` / `700`, `--font-arabic`), zero negative letter-spacing, `+0.08` line-height boost.
- **Numbers / Codes / Balances**: `font-variant-numeric: tabular-nums`.
- **Senior Profile Scaling**: When `user.profile === "SENIOR"` or `textScale > 1`, apply `1.20×` font scaling (`--text-scale: 1.2`) and enlarged alert targets.

---

## 4. Spacing, Radii, Shadows & Surface Recipe

- **4px Base Grid**: `4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 120` px.
- **Border Radius**:
  - Inputs / pills / clue chips: `10px–12px`
  - Standard cards & panels: `16px–20px` (`rounded-2xl`)
  - Hero / PhoneFrame / Modal / ReflexPanel: `24px` (`rounded-3xl`)
  - Status badges / traffic light dots: `9999px` (`rounded-full`)
- **Soft Fintech Shadows**:
  - `shadow-sm`: `0 1px 3px rgba(43, 47, 54, 0.06)`
  - `shadow-md`: `0 10px 30px -8px rgba(43, 47, 54, 0.10)`
  - `shadow-lg`: `0 24px 48px -16px rgba(43, 47, 54, 0.14)`
- **Decoration**: Soft rounded blobs or a subtle geometric wave in `--brand-teal` / `--brand-gold` / `--brand` at `<= 8%` opacity. No clip-art, no stock photos, no hooded hackers, no heavy 3D, no readability-hurting gradients.

---

## 5. Core Shared Components

1. **`PhoneFrame`**: Realistic smartphone mockup (`rounded-[36px]`, notch/Dynamic Island, status bar, `300–360px` width) reused across Hero, `/projet`, `/link-checker`, `/call-guardian`, `/coach`, and `/demo/jury`.
2. **`TrafficLight`**: Vertical or horizontal 3-lamp indicator (`Vert`, `Orange`, `Rouge`) with flat circles, crisp state ring, and smooth `300ms` glow transition.
3. **`RiskBadge`**: Semantic pill pairing icon + `Sécurisé` / `Suspect` / `Dangereux` label (`4.5:1` AA contrast).
4. **`ClueChip`**: Highlighted signal pill explaining a single fraud clue in plain language (e.g., *Urgence*, *Domaine sosie*, *Demande d'OTP*).
5. **`ReflexPanel`**: 3-step horizontal/stacked card for **STOP → VÉRIFIER → SIGNALER**, optional official contact CTA (`OFFICIAL_BANK_CONTACT_URL`), and mandatory footer notice.
6. **`StepTimeline`**: 3-step animated horizontal/vertical flow (*Recevoir → Analyser → Conseiller* or *Alerte → Compréhension → Canal officiel*).
7. **`BeforeAfterSplit`**: Two-column comparison (*Client seul* in muted red/grey vs *Client avec Vigilance IA* in green/teal), revealing the second column sequentially.
8. **`PersonaCard`**: Fictional customer profile card (avatar initials/badge, age, job, digital level, 3-line story).
9. **`CanvasGrid`**: Clean 9-block Business Model Canvas CSS grid with concise 3–6 word entries per block.
10. **`SponsorLogos`**: Unified component rendering trimmed `attijariwafa-fondation.png`, `injaz-maroc.png` (inside a white rounded chip in dark mode), and the clean typographic `"Innovation Camp · iCamp"` wordmark.
11. **`Marquee`, `Reveal`, `Tilt`, `CountUp`, `PageTransition`**: Motion primitives (transform & opacity only, `prefers-reduced-motion` safe).

---

## 6. Motion & Performance Budget

- **Durations**: `300ms` (micro-transitions, traffic light glow, step highlights) to `600ms` (scroll reveals, gauge sweep, Avant/Après sequence). Soft easing `[0.22, 1, 0.36, 1]`.
- **No gimmicks**: No bounce, spin, or exaggerated fly-ins. Animate **only `transform` and `opacity`**.
- **Shared Page Transitions**: Consistent `PageTransition` wrapper (`opacity: 0 → 1`, `y: 6 → 0`, `240ms`) across routes.
- **Scroll & Smoothness**: Lenis smooth scroll (`duration: 1.0`, disabled for reduced motion), lazy-loaded GSAP/ScrollTrigger sections, `CLS = 0`, `LCP < 2.5s`, `INP < 200ms` on mobile, skeletons on all async boundaries, prefetch on primary links, and `/api/health` warm-up ping on entry.

---

## 7. Logos, Accessibility & RTL

- **Logos**: Trimmed PNGs at `/logos/attijariwafa-fondation.png` and `/logos/injaz-maroc.png` with exact `sharp` pixel dimensions + typographic iCamp wordmark. White rounded chip container in dark mode.
- **Icons**: `lucide-react` exclusively, `strokeWidth={1.75}`.
- **Accessibility**: WCAG AA contrast, visible `--focus-ring` (`2px`, offset `2px`), `44px × 44px` minimum touch targets, `aria-live="polite"` on verdicts, `role="alertdialog"` on high-risk call/transfer overlays, full keyboard navigation.
- **RTL (`ar`)**: Logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), `dir="ltr"` + `unicode-bidi: isolate` on URLs/IBANs/amounts, `rtl:rotate-180` on directional arrows only.
