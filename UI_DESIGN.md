# Lattice General UI Architecture & Screen Blueprints

This document specifies the screen layouts, navigation chrome, component hierarchy, responsive behavior, and interaction flows for [`lattice.cityoftraitors.com`](file:///home/cwisniewski/lattice). All visual tokens, colors, typography, and heatmap rules follow [`STYLE_GUIDE.md`](file:///home/cwisniewski/lattice/STYLE_GUIDE.md).

---

## 1. Information Architecture & Route Map

Lattice separates **wide analytical workspaces** (`1540px` max-width) from **focused operational forms** (`920px` max-width), matching Seeker's layout rhythm:

| Route | View | Container Width | Auth Required | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `/` | **Matchup Matrix** | `1540px` | Yes (or `/demo`) | Primary matchup heatmap, $P_{\text{field}}$ KPI strip, Diagnostic Drawer trigger |
| `/log` | **Log Match** | `920px` | Yes | Full-screen tournament-floor offline match logger (also accessible as desktop modal) |
| `/decks` | **Decklists** | `1540px` | Yes | Versioned 75-card decklist manager, parent-version Package Diffs, sideboard plans |
| `/meta` | **Metagame** | `1540px` | Public / Yes | MTGTop8 format breakdown, macro distribution, staple card inclusion rates |
| `/account` | **Account & MCP** | `920px` | Yes | Profile defaults, `lat_live_...` MCP API tokens, Markdown tournament report exporter |
| `/admin` | **Admin** | `920px` | Admin only | Unmapped MTGTop8 archetype alias mapper (`> 1.5%` share) & scraper telemetry |
| `/login` | **Sign In** | `420px` | Public | Minimal Discord OAuth2 entry plate + Interactive Demo link |
| `/demo` | **Interactive Demo** | `1540px` | Public | Pre-seeded read-only/sandbox Premodern workspace (mirrors Seeker's `/demo`) |

---

## 2. Global App Shell (`+layout.svelte`)

### Top Navigation Bar (`height: 58px`, sticky, `z-index: 1000`)
- Solid `var(--color-bg-elevated)` surface, `border-top: 2px solid var(--color-primary)`, `border-bottom: 1px solid var(--color-border)`.
- Inner wrapper: `max-width: 1540px; margin: 0 auto; padding: 0 1rem;`.

```text
+----------------------------------------------------------------------------------------------------------+
| [◇ Lattice]  [ PREM | LE ]     Matrix   Decks   Meta          [Offline · 2]  [+ Log Match]  [Theme] [AV] |
+----------------------------------------------------------------------------------------------------------+
```

- **Left Cluster**:
  - **Brand Link**: `28px` monochrome Mycosynth Teal `<Logo />` + `Lattice` (`IBM Plex Sans 700`, `1.05rem`).
  - **Format Switcher**: Compact `32px` segmented toggle (`PREM` | `LE`, extensible as formats are added). Changing format updates the active `formatStore` across `/`, `/log`, `/decks`, and `/meta` without losing route context.
- **Center / Primary Nav**:
  - Rectangular `var(--radius-sm)` links (`Matrix`, `Decks`, `Meta`) with `class:active` (`--color-primary-alpha` fill + `--color-primary` ink) and `aria-current="page"`.
  - At `<= 768px`, hide `.nav-label` and collapse each route link to a `34px × 34px` icon button.
- **Right Cluster**:
  - **Offline / Outbox Status Badge** *(conditionally rendered only when offline, `queuedCount > 0`, or syncing)*: e.g. `Offline · 2 Queued` in `--color-warning-bg` / `--color-warning`. Clicking opens a lightweight Outbox Popover listing pending matches and a manual `Retry Sync` button.
  - **`+ Log Match` Primary CTA**: Solid `--color-primary` button with `--color-text-on-primary` ink (`height: 34px`). On desktop (`>= 769px`), opens the **Global Quick-Log Modal** (so pilots never lose their scroll position in the Matrix); on mobile (`<= 768px`), collapses to a `34px × 34px` `+` button navigating directly to `/log` for thumb-friendly full-screen entry.
  - **Theme Toggle** (`Light` / `Dark`) + **User Dropdown** (`Account & MCP`, `Admin` if authorized, `Sign out`).

### Footer
- Clean single-row footer aligned with `seeker.cityoftraitors.com` (`max-width: 1540px`), linking sibling properties (`City of Traitors`, `Seeker`) and displaying the unobtrusive Wizards of the Coast Fan Content Policy notice.

### Demo Mode Banner (on `/demo`)
- Compact `38px` bar directly under the navbar framed with sparse `--color-etherium-bg` and `--color-etherium-border`: `DEMO` micro-tag + concise note (`Viewing sample Premodern testing data · Changes stay local`) + `Sign in with Discord` link.

---

## 3. Screen Blueprints

### Screen 1: Matchup Matrix Dashboard (`/`)

The primary analytical workspace. Designed so a pilot sees their field-weighted edge ($P_{\text{field}}$), field coverage, and exact weak/strong pairings in one screen without visual clutter.

#### Desktop Layout (`>= 769px`)

```text
+----------------------------------------------------------------------------------------------------------+
|  P_field (Field-Weighted)     Raw Win Rate             Field Coverage           Execution Spread         |
|  58.4%   [k=4]                55.2%  (58-46-1)         78.6% of PREM            +3.2% vs raw             |
|  Active: UW Landstill v1.4    105 matches logged       11 / 14 Tier archetypes  Strong vs top meta       |
+----------------------------------------------------------------------------------------------------------+
| [My Data | Community | Delta Δ]  [All | Aggro | Control | Combo]  [Last 2 Mo v] [Smooth k=4] [Export MD] |
+----------------------------------------------------------------------------------------------------------+
| Pilot Archetype         | Replenish  | Dreadnought | Sligh      | Elves      | Terrageddon | The Rock    |
| (Sticky Left, 230px)    | 12.4% meta | 10.8% meta  | 9.1% meta  | 8.2% meta  | 7.6% meta   | 6.5% meta   |
|-------------------------|============|=============|============|============|=============|=============|
| UW Landstill  [v1.4]    |   41.7%    |    68.8%    |   64.3%    |   50.0%    |    57.1%    |    72.7%    |
| P_field 58.4% · 46-32   |    5-7     |    11-5     |    9-5     |    4-4     |     4-3     |     8-3     |
|                         |            |   ══════    |            |            |   (dashed)  |             |
|-------------------------|------------|-------------|------------|------------|-------------|-------------|
| Replenish     [v1.1]    |   50.0%    |    37.5%    |   75.0%    |   66.7%    |      —      |    40.0%    |
| P_field 53.9% · 12-14   |    2-2     |     3-5     |    3-1     |    2-1     |     [+]     |     2-3     |
+----------------------------------------------------------------------------------------------------------+
```

- **KPI Summary Strip** (4-column CSS grid, `gap: 0.75rem`, collapsing to `2×2` on mobile):
  - Solid `var(--color-bg-elevated)` cards (`border: 1px solid var(--color-border)`, `--radius-md`, compact `12px 16px` padding).
  - Reflects the currently selected **Focus Pilot Archetype** (or all pilot decks when none is focused). Clicking a pilot archetype row name in the sticky left column focuses that deck's KPIs.
  - Metrics: **`P_field`** (with `k=4` tag when smoothed), **`Raw Win %`** (`W-L-D` + match count), **`Field Coverage %`** (share of current MTGTop8 meta tested + visual slim `3px` teal progress hairline), and **`Execution Spread`** (`P_field - Raw`, signed mono delta).
- **Unified Workspace Toolbar** (`.workspace-toolbar`, `z-index: 120`, all controls `height: 34px`):
  - **View Mode Segmented Control**: `My Data` · `Community` · `Delta Δ`.
  - **Macro Filter**: `All` · `Aggro` · `Control` · `Combo`.
  - **Window Select**: `All Time` · `Last 30 Matches` · `Last 2 Months` · `By Event…` (populated from pilot's logged events).
  - **Bayesian Smoothing Toggle**: `Smooth (k=4)` (`aria-pressed="true|false"`), active state uses `--color-primary-alpha` + `--color-primary` border.
  - **Export Markdown Button**: Copies a clean `cityoftraitors.com`-formatted tournament summary table to clipboard (with inline `Copied` confirmation).
- **The Matrix Table (`<table>` inside solid `--color-bg-elevated` container, `border-radius: var(--radius-md)`)**:
  - **Sticky Left Column (`230px`, `z-index: 5` body / `50` corner)**: Archetype name, compact version stamp (`v1.4` in sparse etherium when active), and mono summary line (`P_field 58.4% · 46-32`). Clicking the archetype name filters/focuses the KPI strip; clicking a secondary chevron opens `/decks?archetype=...`.
  - **Opponent Columns (`min-width: 96px`, sorted left-to-right by MTGTop8 `Meta Share %`)**:
    - Column header shows opponent name, mono share (`12.4%`), and a proportional `2px` bottom meter bar in `--color-primary` (visually conveying how much of the metagame each column represents).
  - **Matrix Cells**:
    - Interactive `<button>` filling the cell (`min-height: 58px`), hover raises inner outline to `var(--color-primary)`.
    - Displays primary mono win rate (`68.8%`) or signed delta (`+11.4% ▲` in Delta mode) above secondary `W-L` record (`11-5`).
    - Sample-size encoding: dashed inner border + muted tint for `n < 5`; solid standard tint for `5 <= n < 15`; crisp `2px` bottom confidence bar for `n >= 15`.
    - Empty (`n = 0`) cells display muted `—` and reveal a subtle `+` on hover; clicking opens Quick-Log prefilled with `[Pilot Archetype] vs [Opponent Archetype]`.
  - **Legend Strip** (slim footer inside the matrix container): Shows color scale swatch (`<40%` · `40–45%` · `45–55%` · `55–60%` · `>=60%`, dynamically swapping to the Delta scale in `Delta Δ` mode) + sample-size cues (`Dashed: n < 5` · `Bar: n >= 15`).

#### Mobile Layout (`<= 768px`)
No pinched horizontal matrix scrolling needed to read matchups:
- KPI strip stacks `2×2`.
- Toolbar wraps into two clean rows (`View Mode` segmented bar on row 1; `Macro` + `Window` + `Smooth` on row 2).
- Each pilot archetype renders as a solid elevated **Archetype Card** (`--color-bg-elevated`, `--radius-md`):
  - Card header: Archetype name + `v1.4` + `P_field 58.4%` (`46-32`, `78.6% cov`).
  - Card body: Responsive `3-column` (or `2-column` at `<= 420px`) grid of compact opponent **Matchup Tiles** sorted by MTGTop8 meta share (`Replenish · 41.7% · 5-7`, `Dreadnought · 68.8% · 11-5`, etc.) preserving exact heatmap colors and sample-confidence borders.
  - Tapping any tile opens the full-screen Matchup Diagnostic Drawer.

---

### Screen 2: Matchup Diagnostic Slide-Over Drawer

Triggered by clicking any played cell on `/` (or from `/meta`). Anchored right at `480px` width on desktop (`100vw` full sheet on mobile), solid `--color-bg-elevated`, `border-left: 1px solid var(--color-border)`, `z-index: 1100`.

```text
+----------------------------------------------------+
| UW Landstill vs Replenish                      [X] |
| PREM · Opponent Meta Share 12.4%  [+ Log Matchup]  |
+----------------------------------------------------+
|  Record        Raw / Smoothed       Pilot Delta    |
|  5-7-0         41.7% / 43.8%        -6.3% vs meta  |
+----------------------------------------------------+
|  Game & Seat Splits                                |
|  On Play (G1)    [███████████░░░░] 57.1% (4-3)     |
|  On Draw (G1)    [█████░░░░░░░░░░] 20.0% (1-4)     |
|  Game 1          [██████░░░░░░░░░] 33.3% (4-8)     |
|  Post-Board G2/3 [████████████░░░] 55.6% (10-8)    |
+----------------------------------------------------+
|  Decklist & Package Deltas (Δ_inclusion)           |
|  +----------------------------------------------+  |
|  | [PACKAGE] v1.4 vs v1.3            +26.7% Δ   |  |
|  |  +2 Seal of Cleansing  -2 Disenchant         |  |
|  |  With: 4-2 (66.7%) · Without: 1-5 (16.7%)    |  |
|  |  Low sample (n=6 / n=6) — below n=10 threshold |
|  +----------------------------------------------+  |
+----------------------------------------------------+
|  Observed Opponent Tech (Δ_nemesis)                |
|  [City of Solitude  -28.4% · n=5]                  |
|  [Defense Grid      -14.2% · n=4]                  |
+----------------------------------------------------+
|  Match History (12)                                |
|  Nov 28 · 2-1 · Play · v1.4 · LobsterCon R4  [Ed]  |
|    Tags: City of Solitude                          |
|    "Boarded out 2 Swords, kept Annul up turn 3."   |
|  Nov 24 · 0-2 · Draw · v1.3 · MTGO League    [Ed]  |
+----------------------------------------------------+
```

- **Header**: Pairing title, format + opponent meta share, `+ Log Matchup` button (prefills Quick-Log with this exact pairing), close `[X]` (and `Escape` key support).
- **Summary Strip**: 3 compact mono KPI plates (`W-L-D`, `Raw / Smoothed %`, `Δ_pilot`).
- **Play/Draw & Game Conversion Bars**: Crisp `6px` machined progress bars (`--radius-xs`) comparing `On Play` vs `On Draw` and `Game 1` vs `Post-Board (G2/3)` — immediately surfacing sideboard leverage or die-roll dependency.
- **Decklist & Package Deltas (`Δ_inclusion`)**:
  - Uses sparse `--color-etherium-border` plates with `PACKAGE` micro-tags whenever multiple cards changed together in one revision (enforcing the confounding-variable guardrail visually).
  - Clearly labels cohorts under the configured `min_sample=10` threshold in muted mono text rather than presenting noisy splits as certainty.
- **Opponent Tech Vulnerability (`Δ_nemesis`)**: Compact wrap list of tagged opponent cards sorted by largest negative win-rate swing.
- **Chronological Match Log**: Compact reverse-chronological list with inline edit/delete affordances, decklist version stamp (`v1.4`), observed opponent card tags, and match/sideboard notes (rendered safely as plain text — never `{@html}`).

---

### Screen 3: Rapid Tournament-Floor Match Logger (`/log` & Quick-Log Modal)

Optimized for **sub-10-second, one-handed, offline-first entry** right after signing the match slip.

```text
+---------------------------------------------------------------+
| Log Match                                        [PREM]  [X]  |
+---------------------------------------------------------------+
| Pilot Deck                                                    |
| [ UW Landstill · v1.4 (Active)                        v ]     |
|                                                               |
| Opponent Archetype                                            |
| [ Search opponent or alias...                           ]     |
| [Replenish 12%] [Dreadnought 11%] [Sligh 9%] [Elves 8%]       |
| [Terrageddon 8%] [The Rock 7%] [Goblins 6%] [Enchantress 5%]  |
|                                                               |
| Result                                 Game 1 Seat            |
| [ 2-0 ] [ 2-1 ] [ 1-2 ] [ 0-2 ] [1-1-1]  [ On Play | On Draw ]|
|                                                               |
| Observed Opponent Tech (optional)                             |
| + Warmth   + Sulfuric Vortex   + Pyroblast   + REB            |
| [ Add any Scryfall card (offline autocomplete)...       ]     |
|                                                               |
| > Event & Sideboard Notes (optional — expands on tap)         |
|                                                               |
| [ Save & Log Another ]                       [ Save Match ]   |
+---------------------------------------------------------------+
```

- **Zero Friction Defaults**: Format and pilot's active decklist version pre-populate automatically from user settings / last logged match.
- **Prevalence-Sorted Opponent Quick-Pick**: Top 8 archetypes from the cached MTGTop8 snapshot appear as 1-tap `44px` buttons (`Name + Meta %`), paired with an alias-aware search box (typing `"dnt"` resolves `Death and Taxes`; `"tog"` resolves `Psychatog`).
- **Tactile Score Bar**: 5 large `44px`-tall buttons (`2-0`, `2-1`, `1-2`, `0-2`, `1-1-1`). Selecting `2-0`/`2-1` applies `--heat-pos-mild-bg` + `--color-success` border; `1-2`/`0-2` applies `--heat-neg-mild-bg` + `--color-error` border; `1-1-1` applies `--heat-even-bg` + `--color-border-hover`.
- **Smart Opponent Tech Chips**: Once an opponent archetype is selected, Lattice surfaces 1-tap chips for the top 6 frequently played hate/flex cards from that archetype's cached MTGTop8 decklists + pilot's own history, plus instant offline Scryfall prefix autocomplete.
- **Optimistic Offline Save**: Generates a UUIDv4 `client_id`, writes immediately to IndexedDB outbox, updates `matrixStore` optimistically, closes modal (or resets opponent/result on `Save & Log Another`), and shows a compact bottom toast (`Logged: 2-1 vs Replenish · Saved offline` with `Undo`).

---

### Screen 4: Decklist Version Manager (`/decks`)

Two-pane desktop workspace (`320px` left rail + flexible right workspace, `max-width: 1540px`; stacked tabs on mobile).

```text
+-------------------------------+--------------------------------------------------------------------+
| Pilot Decks     [+ Import 75] | UW Landstill · v1.4  [ACTIVE]                 [Copy MTGO] [Edit]   |
|-------------------------------| Created Nov 21 · 32 matches · 59.4% raw · 61.1% P_field            |
| v UW Landstill (4 lists)      |--------------------------------------------------------------------|
|   > v1.4  ACTIVE   32m  59.4% | Package Diff vs v1.3  [PKG-04]                                     |
|     v1.3           24m  54.2% |  +2 Humility          +1 Decree of Justice   (MB)                  |
|     v1.2           18m  50.0% |  -2 Wrath of God      -1 Fact or Fiction     (MB)                  |
|     v1.1           11m  45.5% |  +1 Seal of Cleansing -1 Disenchant          (SB)                  |
| > Replenish (2 lists)         |--------------------------------------------------------------------|
| > Sligh (1 list)              | Mainboard (60)                         | Sideboard (15)            |
|                               |  4 Swords to Plowshares                |  3 Hydroblast             |
|                               |  4 Standstill                          |  2 Blue Elemental Blast   |
|                               |  4 Counterspell                        |  2 Seal of Cleansing      |
|                               |  2 Humility                     [+2]   |  2 Tormod's Crypt         |
|                               |  ...                                   |  ...                      |
|                               |--------------------------------------------------------------------|
|                               | Sideboard Guide (optional, collapsible by opponent archetype)      |
+-------------------------------+--------------------------------------------------------------------+
```

- **Left Lineage Rail**: Collapsible archetype groups with version history (`v1.4` → `v1.1`), sparse etherium `ACTIVE` stamp on the version defaulted in `/log`, plus mono match count & raw win %.
- **Package Diff Plate**: Automatically compares the selected revision against its parent version, displaying emerald `+N Card` additions and crimson `-N Card` removals grouped under the revision's `Package ID` (visually bridging `/decks` to the `Δ_inclusion` cards inside the Diagnostic Drawer).
- **Plaintext 75-Card Import Modal (`+ Import 75`)**:
  - Paste MTGO / Moxfield / MTGTop8 list (`4 Swords to Plowshares`, blank line or `Sideboard:` divider).
  - Live client-side validation against the cached Scryfall oracle dictionary highlights unknown lines before submit.
  - Displays a live **Diff Preview vs. Current Active Version** right inside the modal so the pilot confirms the exact card swaps and package delta before creating `v1.5`.

---

### Screen 5: Metagame Explorer (`/meta`)

Clean, zero-horizontal-scroll view (`max-width: 1540px`) surfacing MTGTop8 scraper data and linking it directly to the pilot's own performance.

- **Toolbar (`34px`)**: Timeframe segmented control (`Last 2 Weeks | Last 2 Months | Major Events`) + Macro filter (`All | Aggro | Control | Combo`) + mono `Updated 06:02 UTC` timestamp.
- **Macro Distribution Bar**: Full-width slim `10px` stacked bar segmented into `Aggro`, `Control`, and `Combo` using the restrained macro colors from `STYLE_GUIDE.md`, with crisp mono labels underneath.
- **Archetype Share Ledger** (`<table>` on desktop, stacked rows on mobile):
  - Columns: `Rank`, `Archetype`, `Macro`, `Meta Share` (mono `%` + proportional teal bar), `Decks Sampled`, `My Record` (direct heat-tinted badge linking straight to the Matchup Diagnostic Drawer!).
- **Expandable Staple Card Inclusions**: Clicking any archetype row expands a clean recessed plate (`--color-bg-secondary`) listing staple cards parsed by `parseMtgtop8Deck` (`Card Name` · `% of Lists` · `Avg Copies`, split by Mainboard / Sideboard).

---

### Screen 6: Account, MCP Tokens & Report Exporter (`/account`)

Focused `920px` single-column stack of solid elevated plates (`--color-bg-elevated`, `--radius-md`), matching Seeker's `/account` page:

1. **Profile & Preferences**: Discord avatar/handle, default format (`PREM` / `LE`), default Bayesian smoothing preference, minimum card-impact sample threshold (`default: 10`), and Light/Dark/System theme toggle.
2. **Tournament Report Markdown Exporter**:
   - Select Format, Decklist, and Event/Window → generates a live monospace preview of a clean Markdown report (Executive $P_{\text{field}}$ table, Matchup Breakdown table, Active Decklist Diff) tailored for `cityoftraitors.com` tournament reports → 1-click `Copy Markdown`.
3. **Remote MCP API Tokens (`lat_live_...`)**:
   - Compact table (`Label`, `Prefix`, `Created`, `Last Used`, `Action: Revoke`).
   - `+ Generate Token` button opens a security modal displaying the full `lat_live_...` secret **exactly once** with a 1-click copy button and confirmation checkbox.
   - Collapsible **Client Setup Snippet** (Claude Desktop / Cursor / Antigravity JSON pointing to `https://lattice.azure-api.net/mcp` — or custom domain `https://lattice-api.cityoftraitors.com/mcp` — with `Authorization: Bearer <token>` and a brief list of the 5 exposed MCP tools).

---

### Screen 7: Admin Panel (`/admin`)

Focused `920px` zero-horizontal-scroll admin ledger (applying the compact 3-column discipline established on Seeker's `/admin`):

1. **Unmapped MTGTop8 Archetypes (`> 1.5%` share)**:
   - 3-column table (`Scraped Name & Share`, `Canonical Mapping` select/new-archetype input, `Save` action). Resolving an alias maps future scrapes and backfills display resolution immediately.
2. **Ingestion & Dictionary Health**:
   - Compact status plates for `syncMtgtop8Meta`, `parseMtgtop8Deck` queue depth, and `syncScryfallCards` (last run UTC, deck count parsed, error state) + manual re-run triggers for admins.

---

### Screen 8: Login (`/login`)

- Centered `420px` elevated card over the dot-free teal diamond lattice canvas.
- `56px` monochrome Mycosynth Teal `<Logo />`, plain `Lattice` heading, single grounded subtitle (`Competitive matchup telemetry for Premodern and Legacy`), solid `Continue with Discord` button, and a quiet secondary link (`Explore Interactive Demo` → `/demo`).
- No feature-carousel bloat or loud gradients.

---

## 4. Planned Svelte Component Hierarchy (`src/lib/components/`)

```text
src/lib/components/
├── brand/
│   ├── Logo.svelte                   # Monochrome Matrix Diamond SVG (currentColor)
│   └── DemoBanner.svelte             # Sparse etherium sandbox banner for /demo
├── layout/
│   ├── Navbar.svelte                 # 58px sticky bar, Format Switcher, Outbox Badge, + Log CTA
│   ├── Footer.svelte                 # Single-row sibling links + WotC Fan Content notice
│   ├── ThemeToggle.svelte            # Light / Dark / System switcher
│   └── OutboxPopover.svelte          # Inspect / retry queued offline matches
├── matrix/
│   ├── KpiStrip.svelte               # P_field, Raw Win %, Field Coverage %, Execution Spread
│   ├── MatrixToolbar.svelte          # 34px Mode / Macro / Window / Smooth(k=4) / Export bar
│   ├── MatrixTable.svelte            # Desktop sticky-column diverging heatmap table
│   ├── MatrixMobileCards.svelte      # <= 768px stacked archetype cards + heat tile grids
│   └── MatchupDrawer.svelte          # 480px slide-over diagnostic drawer (Δ_inclusion, Δ_nemesis, log)
├── logging/
│   ├── QuickLogForm.svelte           # Shared form body used by /log page and desktop QuickLogModal
│   ├── QuickLogModal.svelte          # Global desktop modal (z-index: 1100)
│   └── OfflineCardAutocomplete.svelte# Instant prefix search against cached Scryfall dictionary
├── decks/
│   ├── DeckVersionRail.svelte        # Left lineage sidebar with version records & active stamp
│   ├── PackageDiffPlate.svelte       # Sparse etherium +/- diff block with Package ID grouping
│   └── DeckImportModal.svelte        # Plaintext 75 parser + live diff preview
├── meta/
│   ├── MacroDistributionBar.svelte   # Restrained Aggro / Control / Combo bar
│   └── MetaArchetypeTable.svelte     # Zero-horizontal-scroll share ledger + expandable staples
└── account/
    ├── MarkdownReportExporter.svelte # Live Markdown preview + 1-click copy
    └── McpTokenManager.svelte        # lat_live_... CRUD + copy-once modal + MCP JSON snippet
```
