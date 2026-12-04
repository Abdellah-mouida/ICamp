# DESIGN.md — Wafa Shield Design System

## 1. Brand Feel

- **Positioning**: Premium Moroccan & international fintech security — modern, calm, trustworthy, and unmistakably protective.
- **Visual Language**: Structured Bento grids, sparing glassmorphism on elevated overlays, soft layered shadows, generous whitespace, and large confident headings.
- **Core Emotional Job**: When a customer is stressed by an urgent SMS, call, or transfer prompt, the interface feels steady, legible, and protective—never chaotic or accusatory.

---

## 2. Color Tokens (CSS Variables)

All components must consume semantic CSS variables (never raw hex values). Define tokens under `:root` (light mode) and `.dark` (dark mode).

```css
:root {
  /* Surfaces & Text — Light */
  --bg: #F8FAFC;
  --surface: #FFFFFF;
  --card: #FFFFFF;
  --border: #E2E8F0;
  --text: #0F172A;
  --muted: #64748B;

  /* Glass Surface — Light */
  --glass-bg: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(15, 23, 42, 0.08);

  /* Brand */
  --brand-from: #F97316;
  --brand-to: #DC2626;
  --brand-accent: #FBBF24;
  --brand-gradient: linear-gradient(135deg, #F97316 0%, #DC2626 100%);

  /* Semantic */
  --safe: #22C55E;
  --safe-soft: rgba(34, 197, 94, 0.12);
  --suspicious: #FACC15;
  --suspicious-soft: rgba(250, 204, 21, 0.16);
  --dangerous: #EF4444;
  --dangerous-soft: rgba(239, 68, 68, 0.12);
  --info: #38BDF8;
  --info-soft: rgba(56, 189, 248, 0.14);

  /* Focus Ring */
  --focus-ring: #F97316;
}

.dark {
  /* Surfaces & Text — Dark */
  --bg: #0B0F1A;
  --surface: #121829;
  --card: #171E33;
  --border: rgba(255, 255, 255, 0.08);
  --text: #F8FAFC;
  --muted: #94A3B8;

  /* Glass Surface — Dark */
  --glass-bg: rgba(18, 24, 41, 0.72);
  --glass-border: rgba(255, 255, 255, 0.10);

  /* Semantic Soft Tints — Dark */
  --safe-soft: rgba(34, 197, 94, 0.16);
  --suspicious-soft: rgba(250, 204, 21, 0.16);
  --dangerous-soft: rgba(239, 68, 68, 0.16);
  --info-soft: rgba(56, 189, 248, 0.16);
}
```

### Non-Color Encoding Rule (Mandatory)
- **Never rely on color alone** to communicate risk, status, or action.
- Every semantic state must pair **color + `lucide-react` icon + explicit localized text label**:
  - `safe`: `--safe` + `ShieldCheck` + localized `"Safe"` / `"Fiable"` / `"آمن"`
  - `suspicious`: `--suspicious` + `AlertTriangle` + localized `"Suspicious"` / `"Suspect"` / `"مشبوه"`
  - `dangerous`: `--dangerous` + `ShieldAlert` + localized `"Dangerous"` / `"Dangereux"` / `"خطير"`
  - `info`: `--info` + `Info` + localized informational label

---

## 3. Typography

### Font Families
- **Headings (FR / EN)**: `"Plus Jakarta Sans"`, loaded via `next/font/google` (`--font-heading`)
- **Body & UI (FR / EN)**: `"Inter"`, loaded via `next/font/google` (`--font-sans`)
- **Arabic (AR, headings & body)**: `"Cairo"`, loaded via `next/font/google` (`--font-arabic`), applied automatically when `locale === "ar"`
- **Numeric Values (balances, IBANs, scores)**: `font-variant-numeric: tabular-nums`

### Type Scale

| Token | Size (Desktop / Mobile) | Weight | Line Height | Letter Spacing | Usage |
| --- | --- | --- | --- | --- | --- |
| `display` | `3.5rem` (56px) / `2.25rem` (36px) | `800` | `1.08` | `-0.03em` | Landing hero headline |
| `h1` | `2.5rem` (40px) / `1.875rem` (30px) | `700` | `1.15` | `-0.025em` | Page titles |
| `h2` | `1.875rem` (30px) / `1.5rem` (24px) | `700` | `1.22` | `-0.02em` | Section headers |
| `h3` | `1.375rem` (22px) / `1.25rem` (20px) | `600` | `1.30` | `-0.015em` | Card & Bento titles |
| `h4` | `1.125rem` (18px) / `1.0625rem` (17px) | `600` | `1.35` | `-0.01em` | Subheaders, modal titles |
| `body-lg` | `1.125rem` (18px) / `1rem` (16px) | `400` | `1.60` | `0em` | Hero lead, coach guidance |
| `body` | `1rem` (16px) / `0.9375rem` (15px) | `400` | `1.55` | `0em` | Default UI & copy |
| `body-sm` | `0.875rem` (14px) | `500` | `1.45` | `0em` | Helper text, table rows |
| `caption` | `0.75rem` (12px) | `500` | `1.40` | `0.01em` | Badges, timestamps, metadata |

*Note for Arabic (`Cairo`)*: Use `letter-spacing: 0em` on all Arabic text (do not apply negative tracking to connected Arabic script) and increase `line-height` by `+0.08` on body copy for legibility.

---

## 4. Spacing, Radius, Shadows & Blur

### Spacing Scale (4px Base Grid)
- Base unit: `4px` (`0.25rem`).
- Standard steps: `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `80`, `96`, `120` px.
- Card internal padding: `20px` (compact), `24px` (default), `32px` (feature Bento card).

### Border Radius Scale
- `--radius-sm`: `8px` (inputs, small badges, inner pills)
- `--radius-md`: `12px` (buttons, dropdown items, chat bubbles)
- `--radius-lg`: `20px` (standard cards, panels, modals)
- `--radius-xl`: `28px` (hero Bento cards, STOP-VERIFY-REPORT callouts)
- `--radius-full`: `9999px` (pills, avatars, status dots)

### Shadow Scale
- `shadow-sm`: `0 1px 2px rgba(15, 23, 42, 0.06)` (light) / `0 1px 2px rgba(0, 0, 0, 0.35)` (dark)
- `shadow-md`: `0 8px 24px -4px rgba(15, 23, 42, 0.08)` (light) / `0 8px 24px -4px rgba(0, 0, 0, 0.45)` (dark)
- `shadow-lg`: `0 20px 44px -12px rgba(15, 23, 42, 0.14)` (light) / `0 20px 44px -12px rgba(0, 0, 0, 0.60)` (dark)
- `shadow-brand`: `0 12px 28px -8px rgba(249, 115, 22, 0.35)` (primary CTA hover elevation)

### Glassmorphism Recipe (Use Sparingly)
Apply only to floating navbars, sticky overlays, and hero highlight badges:
```css
background: var(--glass-bg);
backdrop-filter: blur(16px) saturate(160%);
-webkit-backdrop-filter: blur(16px) saturate(160%);
border: 1px solid var(--glass-border);
```

---

## 5. Layout & Grid

- **Max Content Width**: `1280px` (`max-w-7xl`), centered with horizontal page gutter `16px` (mobile), `24px` (tablet), `32px` (desktop).
- **App Shell (Virtual Bank)**: Sticky top bar + collapsible sidebar (`260px` desktop, drawer on mobile) + main content container (`max-w-6xl`).
- **Grid System**: 12-column CSS Grid on desktop (`gap-6`, `24px`), 4-column on mobile (`gap-4`, `16px`).
- **Breakpoints** (mobile-first):
  - `sm`: `640px`
  - `md`: `768px`
  - `lg`: `1024px`
  - `xl`: `1280px`
- **Landing Section Vertical Rhythm**: `py-16` (`64px`) mobile, `py-24` (`96px`) tablet, `py-32` (`128px`) desktop.
- **Mobile-First Rules**:
  - Primary actions stack full-width below `640px`.
  - No horizontal scroll on any viewport (`overflow-x: clip`).
  - Minimum `44px × 44px` interactive hit area on mobile controls.

---

## 6. Components & Interaction States

Every interactive element must define **default, hover, focus, active, disabled, and loading** (where applicable) states.

### 6.1 Button (`primary`, `secondary`, `ghost`, `magnetic`)
- **Primary**: Background `--brand-gradient`, white `#FFFFFF` label, `radius-md`, `min-h-[44px]`.
  - *Hover*: subtle lift (`translateY(-1px)`), `shadow-brand`, brightness `1.05`.
  - *Focus*: `2px` solid `--focus-ring` with `2px` offset.
  - *Active*: `scale(0.98)`.
  - *Disabled*: `opacity-50`, `cursor-not-allowed`, no shadow/lift.
  - *Loading*: `Loader2` spinning icon + disabled interaction + `aria-busy="true"`.
- **Secondary**: Background `--surface`, `1px` border `--border`, text `--text`.
  - *Hover*: background subtle tint (`--bg`), border darkens/brightens slightly.
- **Ghost**: Transparent background, text `--muted` → `--text` on hover, subtle fill `--border` on hover.
- **Magnetic** (landing hero/key CTAs only): Subtle pointer-follow translation capped at `±6px` inside a bounding wrapper; disabled automatically on touch devices and when `prefers-reduced-motion: reduce`.

### 6.2 Input / Textarea / Select
- Background `--surface` (dark: `--card`), `1px` border `--border`, `radius-md`, `min-h-[44px]`, text `--text`, placeholder `--muted`.
- *Hover*: border opacity/contrast increases.
- *Focus*: `border-color: var(--focus-ring)` + `0 0 0 3px rgba(249, 115, 22, 0.18)`.
- *Error (`aria-invalid="true"`)*: border `--dangerous`, inline error message below with `AlertCircle` icon.
- *Disabled*: `opacity-50`, muted background.
- *Loading*: inline trailing spinner inside wrapper when validating asynchronously.

### 6.3 Card
- Background `--card`, `1px` solid `--border`, `radius-lg`, `shadow-sm`, padding `24px`.
- Interactive cards: *Hover* elevates to `shadow-md` and borders tint subtly; *Focus-within* shows focus outline; *Loading* displays matching Skeleton card.

### 6.4 Badge (Standard & Demo Badge)
- Pill (`radius-full`), `px-3 py-1`, `caption` font, `1px` border.
- **"Demo / fictional data" Badge**: Persistent info/amber pill (`--info-soft` or subtle brand-tinted border + `FlaskConical` or `Shield` icon) visible in the bank header, login card, and landing demo widget.

### 6.5 Risk Gauge
- Semicircular or radial arc gauge (`0–100` risk score) with animated stroke fill on mount/result (`tabular-nums` center readout).
- Color interpolates strictly to semantic tier (`0–34` `--safe`, `35–69` `--suspicious`, `70–100` `--dangerous`) paired with risk label and icon directly inside/below the readout.
- *Loading*: pulsing neutral track arc.

### 6.6 Risk Badge (`safe` / `suspicious` / `dangerous`)
- `safe`: `--safe-soft` bg, `--safe` border/text (`>= AA` contrast on text), `ShieldCheck` icon + label.
- `suspicious`: `--suspicious-soft` bg, `--suspicious` border + high-contrast text, `AlertTriangle` icon + label.
- `dangerous`: `--dangerous-soft` bg, `--dangerous` border/text, `ShieldAlert` icon + label.

### 6.7 STOP → VERIFY → REPORT Panel
- Elevated `radius-xl` card with 3 numbered, icon-paired step blocks connected horizontally on desktop and stacked vertically on mobile:
  1. **STOP** (`OctagonAlert` / `Hand`): Pause immediately; do not click, reply, share codes, or validate the transfer.
  2. **VERIFY** (`PhoneCall` / `ShieldCheck`): Check via the official bank channel (`OFFICIAL_BANK_CONTACT_URL`)—never trust numbers or links inside the message.
  3. **REPORT** (`Flag` / `FileWarning`): Log the incident in Wafa Shield Reports so others stay protected.
- Displays contextual action buttons (e.g., *"Cancel Transfer"*, *"Open Official Contact Info"*, *"Report This Attempt"*).

### 6.8 Navbar
- Sticky top bar (`h-16` / `64px`), glassmorphism recipe on scroll, max-width container.
- Contains: Wafa Shield brand mark, primary nav links, language switcher (`FR` / `EN` / `AR`), dark/light theme toggle, `"Demo / fictional data"` badge (in bank shell), and primary CTA.
- Mobile: clean hamburger drawer (`>= 44px` button) with focus trap.

### 6.9 Footer
- Structured multi-column footer (`--surface`, top border `--border`).
- Displays: Wafa Shield summary, sponsor logos (**Fondation Attijariwafa bank**, **INZAJ**, **iCamp**), Team 15 credit, quick links, and explicit disclaimer: *"Virtual demonstration bank — all accounts, amounts, and transactions are fictional."*

### 6.10 Team Card
- `radius-lg` card displaying Team 15 member avatar (4:3 or 1:1 rounded photo with fallback initials), name, role badge, short bio, and optional links.
- *Hover*: subtle lift + border glow. *Loading*: avatar circle + 3-line skeleton.

### 6.11 Chat Bubble (Anti-Scam Coach)
- **User bubble**: aligned end (`justify-end`, respects RTL), `--brand-gradient` or `--card` tinted accent, `radius-lg` with tight bottom-end corner.
- **Coach bubble**: aligned start (`justify-start`), `--card` background, `1px` `--border`, Wafa Shield Coach avatar + badge, supports structured STOP-VERIFY-REPORT callout chips.
- *Loading*: 3-dot typing indicator (`aria-label="Coach is typing"`).

### 6.12 Toast
- Top-end (or bottom-end on mobile) floating notification using glass/card surface, semantic icon + title + concise description + dismiss button (`>= 44px` hit target), `role="status"` / `aria-live="polite"`.

### 6.13 Modal / Drawer
- Centered Modal on desktop (`radius-xl`, `max-w-lg`), bottom Drawer/Sheet on mobile (`radius-t-xl`).
- Backdrop: `rgba(11, 15, 26, 0.65)` + subtle blur.
- Mandatory focus trap, `Escape` to close, return focus to trigger on close. Used for Transaction Guard interception and confirmation flows.

### 6.14 Skeleton
- `--border` base fill with low-contrast shimmer sweep (static pulse/solid fill under `prefers-reduced-motion`). Matches exact layout geometry of cards, gauges, and list rows to prevent CLS.

---

## 7. Motion System

- **Performance Rule**: Target **60fps**. Animate **only** `transform` and `opacity` (plus SVG `stroke-dashoffset` for the risk gauge). Never animate layout properties (`width`, `height`, `top`, `left`, `margin`).
- **Durations**:
  - `fast`: `150ms` (hover, focus, button press, badge transitions)
  - `base`: `300ms` (cards, modals, drawers, tab switches, chat bubbles)
  - `slow`: `600ms` (hero entrances, risk gauge sweep, scroll reveals)
- **Easings**:
  - Default UI out: `cubic-bezier(0.22, 1, 0.36, 1)`
  - Gentle spring (Framer Motion): `{ type: "spring", stiffness: 320, damping: 28 }`
  - Linear: reserved strictly for continuous scroll-linked progress
- **Stagger Rules**: `50ms–70ms` per child, capped at max `6` staggered items so lists never feel sluggish.
- **Scroll-Reveal Pattern**: Fade in (`opacity: 0 → 1`) + small rise (`translateY(16px) → 0`), `once: true`, viewport threshold `0.15`.
- **Parallax Limits**: Maximum `±24px` vertical offset on decorative hero mesh/shield layers only; never apply parallax to text or interactive forms.
- **3D Tilt Limits**: Maximum `±4deg` rotateX/rotateY on desktop hero/Bento showcase cards only; disabled on touch and reduced motion.
- **Count-Up Behavior**: Numeric stats and risk score animate from `0` to target over `600ms` with `tabular-nums`; render final value immediately under `prefers-reduced-motion`.
- **Typing Effect**: Optional subtle streaming reveal on AI Coach demo previews (`<= 15ms` per token/chunk); must never delay critical warnings or Transaction Guard verdicts.
- **Page Transitions**: Subtle `opacity` + `8px` vertical fade (`150ms–200ms`) via Framer Motion; never block navigation.
- **GSAP + ScrollTrigger Rules**:
  - Use strictly inside `useEffect` / `gsap.context()` with proper cleanup (`ctx.revert()`).
  - Reserve for landing storytelling sequences (e.g., STOP → VERIFY → REPORT scroll progression).
  - Wrap with `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)`.
- **Lenis Config**:
  - Enable smooth scrolling on the public landing page only (`duration: 1.0`, `smoothWheel: true`).
  - Disable Lenis inside modals/drawers and whenever `prefers-reduced-motion: reduce` is active.
- **Reduced Motion Fallback (Mandatory)**: Every motion wrapper in `src/components/motion/` must check `useReducedMotion()` / `@media (prefers-reduced-motion: reduce)` and disable transforms, parallax, tilt, Lenis, and GSAP timelines.

---

## 8. Logo Usage

Three partner/event logos live under `/public/logos/`:
1. `/public/logos/attijariwafa-fondation/` (Fondation Attijariwafa bank)
2. `/public/logos/inzaj/` (INZAJ)
3. `/public/logos/icamp/` (iCamp)

### Placement & Rules
- **Where They Appear**:
  - **Navbar**: Wafa Shield mark (with subtle iCamp badge on landing).
  - **Sponsors Strip (Landing)**: All 3 partner/event logos side by side with equal visual weight.
  - **Footer**: All 3 logos in the attribution row alongside Team 15.
  - **Login Page**: Compact attribution row below the demo login card.
- **Clear Space**: Maintain at least `0.5×` logo height of clear padding around every logo; never crop or overlap.
- **Minimum Sizes**: Minimum height `28px` on mobile, `36px` on desktop (sponsor strip & footer).
- **Light / Dark Variants**: Provide light and dark-compatible logo assets (or place logos cleanly inside an adaptive neutral container if an asset is dark-ink only) so contrast remains crisp in both modes.
- **Implementation**: Always render via `next/image` with explicit `width`, `height`, and localized `alt` text; never stretch aspect ratios (`object-contain`).

---

## 9. Iconography & Imagery

- **Icon Library**: `lucide-react` exclusively.
- **Stroke Width**: Standard `1.75` across all UI icons (`strokeWidth={1.75}`).
- **Sizes**: `16px` (inline/badges), `20px` (buttons/nav), `24px` (cards/steps), `32px+` (empty states & hero badges).
- **Illustration Style**: Abstract vector shields, subtle radial gradient meshes (`#F97316` / `#DC2626` / `#38BDF8` at low opacity), clean geometric cards. Avoid cheesy stock photos, padlocks-with-hoodies clichés, or cluttered 3D renders.

---

## 10. Accessibility

- **Contrast**: Minimum **WCAG AA** (`4.5:1` normal text, `3:1` large text & UI borders/icons) in both light and dark modes. Note: when displaying `--suspicious` (`#FACC15`) text on light backgrounds, pair it with dark ink (`#0F172A` or `#854D0E`) so contrast passes AA.
- **Focus Rings**: Never remove `:focus-visible` outlines. Always render a `2px` `--focus-ring` ring with `2px` offset.
- **Keyboard Navigation**: Every menu, tab, accordion, modal, coach input, academy choice, and language switcher must be fully operable with `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`.
- **ARIA & Semantics**: Proper landmarks (`header`, `nav`, `main`, `footer`), `aria-live="polite"` for AI analysis results and toasts, `role="alertdialog"` for high-risk Transaction Guard interruptions, descriptive `aria-label` on icon-only buttons.
- **Touch Targets**: Minimum `44px × 44px` clickable area on all buttons, toggles, and links on mobile.
- **RTL Mirroring Rules (`locale === "ar"`)**:
  - Set `dir="rtl"` and `lang="ar"` on `<html>`.
  - Use Tailwind logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) instead of `ml-*`/`mr-*`/`left-*`/`right-*`.
  - Mirror directional icons (arrows, chevrons, back buttons) using `rtl:rotate-180` where semantically directional; **do not** mirror shields, checkmarks, clocks, or numbers.
  - Keep IBANs, URLs, and numeric amounts `dir="ltr"` with `unicode-bidi: isolate` so digits never reorder awkwardly inside Arabic sentences.

---

## 11. Tone of Voice & Microcopy

### Principles
- **Short & Plain**: Clear everyday words over security jargon. Say *"Fake bank link"* instead of *"Credential-harvesting phishing vector."*
- **Empathetic & Calm**: Scam victims are targeted by trained manipulators—**never blame, scold, or mock the user**.
- **Action-First**: Every warning tells the user *why* it looks risky and *what to do right now* using **STOP → VERIFY → REPORT**.

### Multilingual Microcopy Examples (STOP → VERIFY → REPORT)

| Step | French (`fr` — default) | English (`en`) | Arabic (`ar` — RTL) |
| --- | --- | --- | --- |
| **STOP** | **Arrêtez tout.** Ne cliquez pas sur ce lien et ne partagez jamais votre code. Un vrai conseiller ne vous pressera jamais ainsi. | **Stop right here.** Do not click this link or share any code. A real bank advisor will never rush you like this. | **توقف الآن.** لا تنقر على هذا الرابط ولا تشارك أي رمز. المستشار البنكي الحقيقي لن يستعجلك أبداً بهذه الطريقة. |
| **VERIFY** | **Vérifiez à la source.** Fermez ce message et contactez votre banque uniquement via son site ou canal officiel. | **Verify directly.** Close this message and contact your bank only through its official website or channel. | **تحقق من المصدر الرسمي.** أغلق هذه الرسالة وتواصل مع بنكك فقط عبر موقعه أو قناته الرسمية. |
| **REPORT** | **Signalez l'alerte.** Enregistrez cette tentative dans Wafa Shield pour garder une trace et protéger d'autres clients. | **Report the attempt.** Log this alert in Wafa Shield to keep a record and help protect other customers. | **أبلغ عن المحاولة.** سجّل هذا التنبيه في Wafa Shield للاحتفاظ بسجل وحماية عملاء آخرين. |
