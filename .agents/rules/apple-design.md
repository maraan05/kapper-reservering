---
trigger: glob
globs: "**/src/**/*.{ts,tsx,css}, **/index.html"
description: "Apple-inspired minimalist design system rules for Andrea's Barbershop frontend."
---

# Apple-Inspired Minimalist Design System — Andrea Barbershop

This rule governs all frontend code (`src/**`, `index.html`). Every screen must feel calm, precise, native, and intentionally crafted—never like a generic SaaS template.

## 1. Color & Surface Tokens

Always use the semantic CSS custom properties defined in `src/index.css` so Light and Dark modes remain harmonious and high-contrast.

### Light Mode (`:root`)
- `--bg`: `#FFFFFF` (primary canvas)
- `--bg-secondary`: `#F5F5F7` (recessed surfaces, secondary controls, subtle footer)
- `--surface-glass`: `rgba(255, 255, 255, 0.78)` (translucent sticky navbar and sheets with `backdrop-filter: blur(20px)`)
- `--text-primary`: `#1D1D1F`
- `--text-secondary`: `#6E6E73`
- `--border`: `rgba(0, 0, 0, 0.08)` (hairline structural divider)
- `--border-strong`: `rgba(0, 0, 0, 0.14)` (interactive outline)
- `--accent`: `#0071E3` (Classic Apple Blue — primary CTA, active date, focus ring)
- `--accent-hover`: `#0077ED`
- `--accent-soft`: `rgba(0, 113, 227, 0.10)`
- `--danger`: `#D70015`
- `--success`: `#248A3D`

### Dark Mode (`.dark`)
- `--bg`: `#000000` (true obsidian canvas)
- `--bg-secondary`: `#1C1C1E` (elevated dark surface)
- `--surface-glass`: `rgba(22, 22, 24, 0.78)`
- `--text-primary`: `#F5F5F7`
- `--text-secondary`: `#86868B`
- `--border`: `rgba(255, 255, 255, 0.12)`
- `--border-strong`: `rgba(255, 255, 255, 0.22)`
- `--accent`: `#0A84FF`
- `--accent-hover`: `#409CFF`
- `--accent-soft`: `rgba(10, 132, 255, 0.16)`
- `--danger`: `#FF453A`
- `--success`: `#30D158`

### Theme Behavior
- Automatically follow `prefers-color-scheme` on first load (no flash via inline `<head>` script in `index.html`).
- Support a 1-tap Light/Dark toggle in the header persisted to `localStorage` (`andrea-theme`).

## 2. Typography

- **Family**: Pure Apple Sans (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`).
- **Display headlines**: Tight negative letter-spacing (`-0.03em` to `-0.04em`), semibold (`600`), tight line-height (`1.06`–`1.12`).
- **Body copy**: `15px`–`17px`, line-height `1.5`, maximum readable measure `< 65ch`.
- **Numbers & times**: Always apply `font-variant-numeric: tabular-nums` (`tabular-nums`) to dates, timeslots (`19:00 – 20:00`), durations, and counters so columns align cleanly.

## 3. Restraint & Anti-Slop Discipline

- **No ALL-CAPS eyebrow labels** above headings.
- **No decorative middle-dot metadata chains** (`A · B · C`) or `WORD — fragment` labels.
- **No single-word color or italic accents** inside headlines.
- **No uniform soft-shadow SaaS cards everywhere**: establish hierarchy through whitespace, canvas-vs-secondary surface shifts (`--bg` vs `--bg-secondary`), and crisp `1px` hairline borders.
- **Spend boldness in one place per screen**:
  - Landing: the display headline, the elevated Apple Blue hover CTA straight to `/book`, and the tactile Horizontal Snap Carousel for Andrea's haircut photos.
  - Booking: the Apple Calendar-style horizontal Date Strip, crisp open vs. softly dimmed `"Bezet"` timeslot pills, and the smooth slide-up Booking Sheet.
  - Barber Dashboard: effortless clarity—clean day-grouped agenda rows and rapid multi-date batch creation.
- **Motion**: Use purposeful, responsive motion (`cubic-bezier(0.22, 1, 0.36, 1)`) for user-triggered actions (CTA hover lift, sheet open/close, lightbox). Respect `@media (prefers-reduced-motion: reduce)`.

## 4. Accessibility, Mobile Craft & Privacy

- Minimum `44px` touch target height on all interactive buttons, pills, and inputs on mobile.
- Visible keyboard focus rings (`outline: 2px solid var(--accent); outline-offset: 2px`) on every interactive element.
- WCAG AA contrast in both Light and Dark themes.
- **Strict privacy**: Never render Andrea's personal phone number anywhere on public pages, footer, confirmation screens, or `.ics` files. Customer phone numbers are only visible inside the authenticated `/admin` dashboard.

## 5. Copywriting & Localization

- Bilingual `NL` (default) and `EN` toggle in the header.
- Sentence case everywhere. Use plain, active verbs (`Afspraak maken`, `Bevestigen`, `Vrijmaken`, `Verwijderen`, `Opslaan`).
- Errors explain clearly what happened and what to do next without apologizing or exposing technical jargon.
