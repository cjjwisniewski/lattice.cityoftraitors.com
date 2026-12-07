# Lattice Frontend UI Style Guide ("Mycosynth Lattice" Design Language)

This guide defines the visual system, CSS design tokens, brand mark, heatmap semantics, layout patterns, and Svelte component conventions for [`lattice.cityoftraitors.com`](file:///home/cwisniewski/lattice) — the Premodern and Legacy Magic: The Gathering matchup matrix, match log, and 75-card decklist tracker under the `cityoftraitors.com` umbrella.

Lattice shares its foundational neutral surfaces, typography, machined geometry, and diamond lattice backdrop with [`seeker.cityoftraitors.com/STYLE_GUIDE.md`](file:///home/cwisniewski/seeker/seeker.cityoftraitors.com/STYLE_GUIDE.md), establishing a cohesive suite (**City of Traitors** / **Seeker** / **Lattice**) with distinct primary accents and matchup-specific visual grammar.

---

## 1. Visual Identity & Core Principles

- **Inspiration**: *Mycosynth Lattice* — an interconnected architectural framework rendered as a calm, high-density competitive testing instrument. Built for fast scanning between tournament rounds and clear statistical signal without visual glare.
- **Shared Family DNA with Seeker**:
  | Dimension | Seeker (*Tezzeret the Seeker*) | Lattice (*Mycosynth Lattice*) |
  | :--- | :--- | :--- |
  | **Neutral Surfaces (Light / Dark)** | Mineral Platinum (`#f3f5f8` / `#ffffff`) · Obsidian Steel (`#0b0f17` / `#171f2e`) | **Identical** |
  | **Typography** | Self-hosted `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`) | **Identical** |
  | **Backdrop Motif** | Dot-free `64px` diamond lattice SVG (`--lattice-bg`) | **Identical geometry**, tinted in Mycosynth Teal (shared `64px` through-line with `cityoftraitors.com`) |
  | **Primary Accent** | Esper Cobalt (`#1d4f91`) / Esper Azure (`#4d88e5`) | **Mycosynth Teal** (`#0f766e` light / `#2bb8ac` dark) |
  | **Sparse Metallic Accent** | Etched Etherium (`#9a7328` / `#d4a84f`) — Foil, Premium, Demo | **Etched Etherium** (`#9a7328` / `#d4a84f`) — Package Deltas (`Δ_inclusion`), Active List stamp, Demo |
  | **Logo Mark** | `{C}` colorless mana symbol inside a loupe (`Logo.svelte`) | **Monochrome 2×2 Matrix Diamond** (`currentColor`) |
  | **Radii & Chrome** | `4px` / `6px` / `8px` · `58px` sticky nav · `34px` toolbar controls | **Identical** (`--radius-xs` `4px`, `--radius-sm` `6px`, `--radius-md`/`lg` `8px`) |
- **No Template Clutter (Anti-Slop Rules)**:
  - **No** `background-clip: text` gradient headings.
  - **No** cargo-cult `backdrop-filter: blur(...)` glassmorphism over flat backgrounds. Every card, table plate, drawer, and navbar uses solid `1px`-bordered elevated surfaces.
  - **No** `999px` / `9999px` pill soup on nav links, search inputs, or data cells; use crisp machined corners (`4px`–`8px`).
  - **No** rainbow feature-grid tiles, pulsing live dots, decorative left/top accent stripes on static containers, or neon-saturated heatmap blocks. (Reserve `border-top: 2px solid var(--color-primary)` exclusively for the sticky site header in `Navbar.svelte` for suite header parity.)
  - **No** pretentious marketing eyebrows or AI-sounding taglines. Keep headings plain, direct, and grounded in competitive MTG terminology (`Matchup Matrix`, `Log Match`, `Decklists`, `Metagame`, `Package Delta`, `Field-Weighted Win %`).
  - **Hero & Documentation Patterns**: Keep the logged-out landing page (`/`) centered on an interactive sample matchup matrix with diagnostic readout and actions integrated directly into the table-frame footer. Format `/about` metrics and architecture docs as two-column monospace specification/glossary lists (`240px 1fr`) with zero decorative icons beside headings.
  - **Shared Suite Footer Colophon**: `Footer.svelte` renders the monochrome 3-mark suite strip (`City of Traitors / Seeker / Lattice`) using the shared inline SVGs, with `Lattice` highlighted via `.suite-item.current`.
- **Theme Switching**: Driven by `document.documentElement.setAttribute('data-theme', 'light' | 'dark')`, initialized pre-paint in `static/theme-init.js` and respecting OS `prefers-color-scheme` by default. **Never** hardcode dark-only or light-only surface or ink values where a token exists.

---

## 2. Brand Mark & Iconography

### Monochrome "Matrix Diamond" Emblem (`Logo.svelte` & `favicon.svg`)
Lattice's mark is a mathematically symmetrical `100×100` diamond divided into a 2×2 matchup matrix around a hollow nexus diamond — rendered strictly **monochrome** via `currentColor` (Mycosynth Teal in navigation, headers, and favicons; **never** multi-tone or gold-centered).

```svelte
<script lang="ts">
	export let size = '1.75rem';
	export let className = '';
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 100 100"
	fill="none"
	shape-rendering="geometricPrecision"
	class={className}
	aria-hidden="true"
>
	<!-- Outer Mycosynth diamond frame -->
	<polygon
		points="50,9 91,50 50,91 9,50"
		stroke="currentColor"
		stroke-width="4.8"
		stroke-linejoin="miter"
	/>
	<!-- Internal 2x2 matrix struts -->
	<line x1="29.5" y1="29.5" x2="41.5" y2="41.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="58.5" y1="58.5" x2="70.5" y2="70.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="70.5" y1="29.5" x2="58.5" y2="41.5" stroke="currentColor" stroke-width="3.8" />
	<line x1="41.5" y1="58.5" x2="29.5" y2="70.5" stroke="currentColor" stroke-width="3.8" />
	<!-- Hollow central nexus diamond -->
	<path
		fill="currentColor"
		fill-rule="evenodd"
		d="M 50 33 L 67 50 L 50 67 L 33 50 Z M 50 42 L 58 50 L 50 58 L 42 50 Z"
	/>
</svg>
```

- **Favicon (`static/favicon.svg`)**: Same geometry on a `#0b0f17` rounded-square plate (`rx="18"`) with `#2bb8ac` monochrome mark so it reads crisply on both light and dark browser tab chrome.
- **PWA Maskable Icons (`192×192`, `512×512`)**: `#0b0f17` canvas with faint teal diamond lattice and the `#2bb8ac` Matrix Diamond centered within the inner `68%` safe zone.
- **UI Iconography (`src/lib/components/brand/Icon.svelte`)**: Zero-dependency, self-hosted geometric SVG icon component (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.65"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, plus a monochrome `fill="currentColor"` path for `discord` and a `spin` prop that respects `prefers-reduced-motion`). Font Awesome is not imported in the production bundle. Standard navigation icon bindings:
  - Matrix: `table-cells` · Events: `trophy` · Log Match: `plus` · Decklists: `layer-group` · Metagame: `chart-bar` · Account/MCP: `key` / `sliders` / `plug` · Admin: `shield-halved` · Offline/Outbox: `cloud-arrow-up` / `wifi`.

---

## 3. Design Tokens (`src/lib/styles/theme.css`)

### Core Neutral, Brand & Status Tokens

| Token | Light ("Mineral Platinum") | Dark ("Obsidian Steel") | Usage |
| :--- | :--- | :--- | :--- |
| `--color-bg-primary` | `#f3f5f8` | `#0b0f17` | Page canvas (with dot-free `64px` `--lattice-bg`) |
| `--color-bg-secondary` | `#eaeef4` | `#121824` | Recessed plates, table headers, unplayed cells, inputs |
| `--color-bg-elevated` | `#ffffff` | `#171f2e` | Primary cards, matrix surface, sticky nav, drawers, modals |
| `--color-bg-hover` | `#e4eaf3` | `#1f2a3d` | Hover states on rows, menu items, ghost buttons |
| `--color-text-primary` | `#111622` | `#e8edf5` | Headings, archetype names, primary numbers |
| `--color-text-secondary` | `#475266` | `#9aa7bc` | Subtitles, metadata, nav links, even-matchup numbers |
| `--color-text-muted` | `#647085` | `#8494ad` | Placeholders, sample counts (`n=4`), empty dashes (`—`) |
| `--color-primary` | `#0f766e` | `#2bb8ac` | **Mycosynth Teal** — primary actions, active nav, logo, focus rings |
| `--color-primary-dark` | `#0c5e58` | `#229c91` | Primary button hover states |
| `--color-primary-alpha` | `rgba(15, 118, 110, 0.11)` | `rgba(43, 184, 172, 0.15)` | Active nav tabs, selected filter toggles, focus halos |
| `--color-text-on-primary` | `#ffffff` | `#071615` | High-contrast ink on filled primary buttons (`>= 5.5:1` light, `>= 8:1` dark) |
| `--color-etherium` | `#9a7328` | `#d4a84f` | **Sparse Etched Etherium** — Package Deltas (`Δ_inclusion`), active version badge, Demo tag |
| `--color-etherium-bg` | `rgba(154, 115, 40, 0.10)` | `rgba(212, 168, 79, 0.12)` | Subtle etherium highlight plate |
| `--color-etherium-border` | `rgba(154, 115, 40, 0.34)` | `rgba(212, 168, 79, 0.36)` | Etherium accent hairline |
| `--color-border` | `#d4dce7` | `#253044` | Machined `1px` hairlines, card/matrix grid dividers |
| `--color-border-light` | `#e2e8f0` | `#1e2738` | Subtle internal row/section separators |
| `--color-border-hover` | `#b2bfd2` | `#384763` | Input, cell, and button hover borders |
| `--color-success` | `#16794c` | `#34c77b` | Favorable win rate, `+` decklist additions, synced status |
| `--color-warning` | `#b4690e` | `#e5a93c` | Offline outbox badge (`Offline · N Queued`), low-sample warnings |
| `--color-error` | `#c92a2a` | `#f06565` | Unfavorable win rate, `-` decklist removals, nemesis drops, destructive actions |
| `--lattice-bg` | Teal diamond SVG (`0.06` alpha) | Teal diamond SVG (`0.075` alpha) | Subtle `64px` dot-free diamond lattice backdrop |
| `--nav-height` | `58px` | `58px` | Sticky navbar height |
| `--radius-xs` / `sm` / `md` / `lg` | `4px` / `6px` / `8px` / `8px` | `4px` / `6px` / `8px` / `8px` | Shared Material-aligned machined corner scale |

### Telemetry & Heatmap Tokens

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--heat-pos-strong-bg` | `rgba(16, 138, 76, 0.24)` | `rgba(34, 197, 94, 0.28)` | Win rate `>= 60.0%` (rich emerald) |
| `--heat-pos-strong-text` | `#0a5030` | `#6ee7b7` | Win rate `>= 60.0%` ink |
| `--heat-pos-mild-bg` | `rgba(15, 118, 110, 0.13)` | `rgba(45, 212, 191, 0.15)` | Win rate `55.0% - 59.9%` (soft teal) |
| `--heat-pos-mild-text` | `#0f6b63` | `#5eead4` | Win rate `55.0% - 59.9%` ink |
| `--heat-even-bg` | `rgba(71, 82, 102, 0.065)` | `rgba(148, 163, 184, 0.08)` | Win rate `45.0% - 54.9%` (neutral slate) |
| `--heat-even-text` | `#3a4559` | `#b8c4d6` | Win rate `45.0% - 54.9%` ink |
| `--heat-neg-mild-bg` | `rgba(217, 119, 6, 0.16)` | `rgba(245, 158, 11, 0.19)` | Win rate `40.0% - 44.9%` (warm amber) |
| `--heat-neg-mild-text` | `#9a4d06` | `#fbbf24` | Win rate `40.0% - 44.9%` ink |
| `--heat-neg-strong-bg` | `rgba(220, 38, 38, 0.25)` | `rgba(239, 68, 68, 0.30)` | Win rate `< 40.0%` (deep crimson) |
| `--heat-neg-strong-text` | `#991b1b` | `#fca5a5` | Win rate `< 40.0%` ink |
| `--delta-pos-bg` | `rgba(15, 118, 110, 0.14)` | `rgba(43, 184, 172, 0.18)` | Pilot Delta `Δ >= +5.0%` (outperforming field) |
| `--delta-pos-text` | `#0c5e58` | `#5eead4` | Pilot Delta positive ink |
| `--delta-neg-bg` | `rgba(180, 105, 14, 0.14)` | `rgba(229, 169, 60, 0.17)` | Pilot Delta `Δ <= -5.0%` (trailing field) |
| `--delta-neg-text` | `#925008` | `#f3be5a` | Pilot Delta negative ink |
| `--delta-leak-bg` | `rgba(201, 42, 42, 0.15)` | `rgba(240, 101, 101, 0.20)` | Severe Pilot Leak (`Δ <= -10.0%`) |
| `--delta-leak-text` | `#991b1b` | `#ff8a8a` | Severe Pilot Leak ink |

### Reference `src/lib/styles/theme.css`

```css
:root,
[data-theme='light'] {
	/* Mineral Platinum — Light */
	--color-bg-primary: #f3f5f8;
	--color-bg-secondary: #eaeef4;
	--color-bg-elevated: #ffffff;
	--color-bg-hover: #e4eaf3;

	--color-text-primary: #111622;
	--color-text-secondary: #475266;
	--color-text-muted: #647085;
	--color-text-on-primary: #ffffff;

	--color-border: #d4dce7;
	--color-border-light: #e2e8f0;
	--color-border-hover: #b2bfd2;

	--shadow-sm: 0 1px 2px rgba(17, 22, 34, 0.05);
	--shadow-md: 0 4px 12px rgba(17, 22, 34, 0.07), 0 1px 3px rgba(17, 22, 34, 0.05);
	--shadow-lg: 0 12px 28px rgba(17, 22, 34, 0.12), 0 2px 6px rgba(17, 22, 34, 0.06);

	--nav-height: 58px;
	--radius-xs: 4px;
	--radius-sm: 6px;
	--radius-md: 8px;
	--radius-lg: 8px;

	/* Mycosynth Teal primary + sparse Etched Etherium accent */
	--color-primary: #0f766e;
	--color-primary-dark: #0c5e58;
	--color-primary-alpha: rgba(15, 118, 110, 0.11);
	--color-accent: #149188;
	--color-etherium: #9a7328;
	--color-etherium-bg: rgba(154, 115, 40, 0.1);
	--color-etherium-border: rgba(154, 115, 40, 0.34);
	--color-disabled: #94a0b4;

	/* Semantic Status */
	--color-success: #16794c;
	--color-success-bg: rgba(22, 121, 76, 0.1);
	--color-success-border: rgba(22, 121, 76, 0.32);
	--color-warning: #b4690e;
	--color-warning-bg: rgba(180, 105, 14, 0.1);
	--color-warning-border: rgba(180, 105, 14, 0.34);
	--color-error: #c92a2a;
	--color-error-bg: rgba(201, 42, 42, 0.09);
	--color-error-border: rgba(201, 42, 42, 0.32);

	/* Diverging Win-Rate Heatmap */
	--heat-pos-strong-bg: rgba(16, 138, 76, 0.24);
	--heat-pos-strong-text: #0a5030;
	--heat-pos-mild-bg: rgba(15, 118, 110, 0.13);
	--heat-pos-mild-text: #0f6b63;
	--heat-even-bg: rgba(71, 82, 102, 0.065);
	--heat-even-text: #3a4559;
	--heat-neg-mild-bg: rgba(217, 119, 6, 0.16);
	--heat-neg-mild-text: #9a4d06;
	--heat-neg-strong-bg: rgba(220, 38, 38, 0.25);
	--heat-neg-strong-text: #991b1b;

	/* Pilot Delta (Δ) Diverging Scale */
	--delta-pos-bg: rgba(15, 118, 110, 0.14);
	--delta-pos-text: #0c5e58;
	--delta-neg-bg: rgba(180, 105, 14, 0.14);
	--delta-neg-text: #925008;
	--delta-leak-bg: rgba(201, 42, 42, 0.15);
	--delta-leak-text: #991b1b;

	/* Self-hosted Typography */
	--font-family:
		'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
		sans-serif;
	--font-mono:
		'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
		monospace;

	/* Dot-free 64px Mycosynth Diamond Lattice */
	--lattice-bg: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M32 0L64 32L32 64L0 32Z' fill='none' stroke='rgba(15,118,110,0.06)' stroke-width='1'/%3E%3C/svg%3E");
	--lattice-size: 64px;

	--transition-fast: 0.14s ease;
	--transition-normal: 0.24s ease;
}

[data-theme='dark'] {
	/* Obsidian Steel — Dark */
	--color-bg-primary: #0b0f17;
	--color-bg-secondary: #121824;
	--color-bg-elevated: #171f2e;
	--color-bg-hover: #1f2a3d;

	--color-text-primary: #e8edf5;
	--color-text-secondary: #9aa7bc;
	--color-text-muted: #8494ad;
	--color-text-on-primary: #071615;

	--color-border: #253044;
	--color-border-light: #1e2738;
	--color-border-hover: #384763;

	--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.36);
	--shadow-md: 0 6px 16px rgba(0, 0, 0, 0.44);
	--shadow-lg: 0 16px 36px rgba(0, 0, 0, 0.56);

	--color-primary: #2bb8ac;
	--color-primary-dark: #229c91;
	--color-primary-alpha: rgba(43, 184, 172, 0.15);
	--color-accent: #5eead4;
	--color-etherium: #d4a84f;
	--color-etherium-bg: rgba(212, 168, 79, 0.12);
	--color-etherium-border: rgba(212, 168, 79, 0.36);
	--color-disabled: #5c6b84;

	--color-success: #34c77b;
	--color-success-bg: rgba(52, 199, 123, 0.13);
	--color-success-border: rgba(52, 199, 123, 0.36);
	--color-warning: #e5a93c;
	--color-warning-bg: rgba(229, 169, 60, 0.13);
	--color-warning-border: rgba(229, 169, 60, 0.36);
	--color-error: #f06565;
	--color-error-bg: rgba(240, 101, 101, 0.13);
	--color-error-border: rgba(240, 101, 101, 0.36);

	--heat-pos-strong-bg: rgba(34, 197, 94, 0.28);
	--heat-pos-strong-text: #6ee7b7;
	--heat-pos-mild-bg: rgba(45, 212, 191, 0.15);
	--heat-pos-mild-text: #5eead4;
	--heat-even-bg: rgba(148, 163, 184, 0.08);
	--heat-even-text: #b8c4d6;
	--heat-neg-mild-bg: rgba(245, 158, 11, 0.19);
	--heat-neg-mild-text: #fbbf24;
	--heat-neg-strong-bg: rgba(239, 68, 68, 0.3);
	--heat-neg-strong-text: #fca5a5;

	--delta-pos-bg: rgba(43, 184, 172, 0.18);
	--delta-pos-text: #5eead4;
	--delta-neg-bg: rgba(229, 169, 60, 0.17);
	--delta-neg-text: #f3be5a;
	--delta-leak-bg: rgba(240, 101, 101, 0.2);
	--delta-leak-text: #ff8a8a;

	--lattice-bg: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M32 0L64 32L32 64L0 32Z' fill='none' stroke='rgba(43,184,172,0.075)' stroke-width='1'/%3E%3C/svg%3E");
}
```

---

## 4. Typography & Tabular Telemetry Rules

- **UI & Prose**: `IBM Plex Sans` (`400`, `500`, `600`, `700`) bundled via `@fontsource/ibm-plex-sans`, referenced via `var(--font-family)`.
- **Numeric Telemetry, Records & Tokens**: `IBM Plex Mono` (`400`, `500`, `600`) bundled via `@fontsource/ibm-plex-mono`, referenced via `var(--font-mono)`.
- **Mandatory `tabular-nums`**: Apply `font-variant-numeric: tabular-nums` on every win percentage (`61.4%`), `W-L-D` record (`14-8-1`), `P_field`, `Field Coverage %`, `Meta Share %`, delta (`+8.4%`, `-12.0%`), card count (`4x`), and timestamp so vertical columns align cleanly.
- **Never** set `* { font-family: ... }` — it clobbers `<code>`, `<pre>`, and `.mono`.
- **Type Scale**:
  - Page Title (`h1`): `1.35rem` (`21.6px`), `700`, `-0.02em` tracking.
  - Section Heading (`h2`): `1.0rem` (`16px`), `600`.
  - KPI Primary Value: `1.5rem` (`24px`), `IBM Plex Mono`, `600`, `tabular-nums`.
  - Matrix Cell Primary Value: `0.875rem` (`14px`), `IBM Plex Mono`, `600`.
  - Matrix Cell Secondary Record (`10-6`): `0.72rem` (`11.5px`), `IBM Plex Mono`, `400`, `--color-text-muted`.
  - Micro-Tags / Column Headers: `0.72rem` (`11.5px`), `IBM Plex Mono` or `IBM Plex Sans 600`, uppercase `0.05em` tracking.

---

## 5. Surfaces, Radii, Sticky Layering & Z-Index Scale

- **Page Widths**:
  - Wide workspace views (`/`, `/events`, `/decks`, `/meta`, `/admin`, navbar, demo banner, footer): `max-width: 1540px; margin: 0 auto; padding: 0 1rem;`
  - Focused content views (`/log`, `/account`, `/about`): `max-width: 860px–920px; margin: 0 auto; padding: 0 1rem;`
  - Auth card (`/login`): `max-width: 410px`.
- **Border Radius Scale**:
  - `var(--radius-xs)` (`4px`): Macro-archetype tags, version stamps (`v1.4`), nemesis/package chips, score micro-badges, format pills (`PREM`, `LE`).
  - `var(--radius-sm)` (`6px`): Buttons, inputs, selects, nav links, `34px` toolbar controls, segmented switches, matrix inner focus frames.
  - `var(--radius-md)` (`8px`): Elevated KPI cards, matrix container, decklist plates, mobile archetype cards, modals.
- **Global Button Primitives (`theme.css`)**: All primary, secondary, and destructive buttons inherit from the global `.btn-pri`, `.btn-sec`, and `.btn-danger` classes in `src/lib/styles/theme.css` (`height: 36px`), with `.btn-sm` (`34px`), `.sm` (`30px`), and `.full` (`width: 100%`) modifiers. Do not re-declare `.btn-pri` / `.btn-sec` / `.btn-danger` in component `<style>` blocks.
- **Toolbar Baseline Alignment**: All desktop controls inside `.workspace-toolbar` (segmented mode switcher, macro filters, timeframe select, smoothing toggle, export button) share a uniform `height: 34px`.
- **Sticky Column Opacity Rule**:
  - On desktop (`>= 769px`), the left `Pilot Archetype` summary column is `position: sticky; left: 0; z-index: 5;`.
  - **Never** apply a bare semi-transparent `rgba(...)` fill to a sticky cell — horizontally scrolled opponent columns will bleed through. Always composite tints over solid `var(--color-bg-elevated)` using `linear-gradient(0deg, <tint>, <tint>), var(--color-bg-elevated)`.
- **Strict Z-Index Contract** (prevents toolbar dropdowns and autocomplete menus from sliding behind sticky matrix headers):
  | Layer | `z-index` | Element |
  | :--- | :---: | :--- |
  | Sticky matrix body cells (`td.col-pilot`) | `5` | Left archetype summary column |
  | Sticky matrix column headers (`thead th`) | `40` | Opponent archetype headers |
  | Top-left matrix corner (`thead th.col-pilot`) | `50` | Corner intersection cell |
  | Workspace toolbar & inline dropdowns (`.workspace-toolbar`) | `120` | Filter bars, search pickers, popovers |
  | Sticky top navbar (`nav`) | `1000` | Global `58px` chrome |
  | Slide-over Drawers & Modals | `1100` | Matchup Diagnostic Drawer, Quick-Log Modal, Deck Import Modal |
  | Toast / Sync Snackbar | `1200` | Optimistic match-logged & outbox-flushed notifications |

---

## 6. Telemetry, Heatmap & Status Semantics

### Matrix View Modes
Lattice renders three distinct lenses on the same matrix grid. Never let users confuse an absolute win rate with a relative Pilot Delta:
1. **`My Performance` & `Community Baseline`**: Use the **5-step Emerald ↔ Slate ↔ Crimson** diverging scale (`--heat-pos-strong` through `--heat-neg-strong`). Display percentage (`62.5%`) over `W-L` (`10-6`).
2. **`Pilot Delta (Δ)`** (`Personal - Community`): Switch automatically to the **Teal ↔ Slate ↔ Amber/Crimson** delta scale (`--delta-pos`, `--delta-neg`, `--delta-leak`), prefix every cell with an explicit sign (`+11.4%`, `-8.2%`, `0.0%`), and show a compact directional glyph (`▲` / `▼`) so color is never the sole cue.
3. **Bayesian Smoothing (`k=4`)**: When enabled, render an active Mycosynth Teal border on the `Smooth (k=4)` toolbar button and suffix matrix headers/drawer readouts with a subtle mono `k=4` tag so pilots always know whether numbers are raw or shrunk toward `50%`.

### Sample-Size Confidence Encoding
Every matrix cell communicates statistical weight without crowding the cell with extra badges:
- **`n = 0` (Unplayed)**: Recessed `--color-bg-secondary` plate with muted `—`. Hover reveals a crisp `+` affordance to open Quick-Log prefilled for that matchup.
- **`1 <= n < 5` (Low Sample)**: `1px dashed var(--color-border-hover)` inner cell outline + `0.68` fill opacity on the tint + muted sample record (`2-1`).
- **`5 <= n < 15` (Standard Sample)**: Standard `1px solid` grid hairline + full tint opacity.
- **`n >= 15` (High Confidence)**: Crisp `2px` top or bottom bar inside the cell in the cell's semantic text color (e.g., `inset 0 -2px 0 var(--heat-pos-strong-text)`), signaling a battle-tested sample at a glance.

### Macro-Archetype Badges (Restrained, Zero Rainbow)
Keep `Aggro`, `Control`, and `Combo` badges scannable without turning the metagame table into neon confetti. Use `--radius-xs` (`4px`), `0.68rem` mono uppercase, and low-chroma machined tints:
- **`AGGRO`**: Warm rust/crimson tint (`--color-error-bg` / `--color-error-border` / `--color-error`)
- **`CONTROL`**: Cool steel-blue tint (`rgba(29, 79, 145, 0.10)` light / `rgba(77, 136, 229, 0.14)` dark, text `#1d4f91` / `#73a6f5`)
- **`COMBO`**: Etched etherium tint (`--color-etherium-bg` / `--color-etherium-border` / `--color-etherium`)

### Card-Level Diagnostics (`Δ_inclusion` & `Δ_nemesis`)
- **Package Deltas (`Δ_inclusion`)**: Framed with sparse **Etched Etherium** hairline (`--color-etherium-border`) and `PACKAGE` micro-tag to honor the confounding-variable guardrail. Card diff lines inside use mono `tabular-nums`:
  - Additions (`+2 Humility`): `--color-success-bg` plate with `--color-success` ink.
  - Removals (`-2 Wrath of God`): `--color-error-bg` plate with `--color-error` ink.
- **Opponent Tech Vulnerability (`Δ_nemesis`)**: Compact `4px` chips showing `Card Name` + mono signed delta (`Warmth  -24.5% · n=8`). Chips exceeding `-10%` receive `--color-error-border` and `--color-error` delta ink.

### Offline & Sync Outbox States
Tournament venues frequently have spotty Wi-Fi. Keep offline state calm, visible, and non-blocking:
- **Online & Synced**: Hidden (no redundant "Online" badge cluttering the navbar).
- **Offline (`0` queued)**: Compact `--color-bg-secondary` + `--color-border` tag: `Offline`.
- **Offline (`N` queued)** or **Pending Retry**: `--color-warning-bg` / `--color-warning-border` / `--color-warning` tag: `Offline · 2 Queued` (click to inspect/retry outbox).
- **Syncing**: `--color-primary-alpha` / `--color-primary` tag with static or reduced-motion-safe icon: `Syncing 2…`.

---

## 7. Responsive Breakpoints, Accessibility & Security

- **Breakpoints**:
  - `>= 1025px`: Full desktop matrix (`max-width: 1540px`), right-anchored `480px` Matchup Diagnostic slide-over drawer, 2-pane `/decks` workspace.
  - `769px – 1024px`: Compact desktop matrix (tighter `86px` opponent columns, sticky pilot column preserved), single-row scrollable toolbar.
  - `<= 768px`:
    - Primary route links move from the top bar into a fixed 5-tab mobile bottom navigation bar (`Matchups`, `Events`, `Log`, `Decks`, `Meta`, or `Home`/`About` when logged out, with `env(safe-area-inset-bottom)` padding); format switcher (`PM` / `LEG`) and user/login controls remain cleanly in the sticky top bar.
    - Matrix (`/`) transforms into stacked solid elevated **Archetype Summary Cards** (`--color-bg-elevated`, `--radius-md`) with a 2- or 3-column grid of opponent matchup heat tiles — zero awkward page-level horizontal scroll.
    - Matchup Diagnostic Drawer opens as a full-screen slide-over sheet (`100vw`).
  - `<= 640px`: Tournament-floor logger (`/log`) enforces `>= 44px` tall touch targets for all score buttons (`2-0`, `2-1`, `1-2`, `0-2`, `1-1-1`), `Play`/`Draw` toggles, and opponent quick-pick tiles.
- **Accessibility**:
  - Visible `:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }` across all interactive controls, including keyboard-navigable matrix cells (`role="gridcell"`, `tabindex="0"`, Enter/Space opens drawer, Escape closes drawer/modal).
  - Respect `@media (prefers-reduced-motion: reduce)` globally.
- **GDPR & Security Rules**:
  - Self-host all fonts (`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`) and inline geometric SVG icons (`Icon.svelte`) — zero external font/icon CDNs.
  - Never render untrusted match notes, decklist text, or MTGTop8 scraped strings via raw `{@html ...}`.
  - Always sanitize external links (e.g., MTGTop8 source deck URLs) with `sanitizeExternalUrl()` and `rel="noopener noreferrer"`.
  - Never send or accept `user_id` from client requests or MCP tool payloads; rely solely on authenticated session / SHA-256 `lat_live_...` token identity.
