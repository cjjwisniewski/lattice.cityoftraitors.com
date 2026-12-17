# Lattice — Competitive MTG Matchup Tracker & Decklist Ledger

**Lattice** (`lattice.cityoftraitors.com`) is a full-stack Magic: The Gathering matchup tracking, tournament session, and decklist versioning application for **Premodern** and **Legacy** pilots. Built as an offline-capable SvelteKit 2 Progressive Web App (PWA) backed by Python Azure Functions, Azure API Management, and MTGTop8/Scryfall data pipelines, it measures field-weighted win rates (`P_field`), card-level Package Deltas, and opponent hate-card impact, and exposes the user's ledger over a remote Model Context Protocol (MCP) server.

* **Live Application:** [https://lattice.cityoftraitors.com](https://lattice.cityoftraitors.com)
* **Interactive Demo (No Sign-In Required):** [https://lattice.cityoftraitors.com/demo](https://lattice.cityoftraitors.com/demo)

---

## Ecosystem Repositories

The full platform spans three repositories:

| Repository | Purpose | Stack |
| :--- | :--- | :--- |
| **`lattice.cityoftraitors.com`** *(This repo)* | Static PWA frontend, offline IndexedDB outbox, matchup matrix, event tracker, deck manager, interactive demo | SvelteKit 2, Svelte 4, TypeScript, Vite 5, `@vite-pwa/sveltekit` |
| **`lattice_functions`** | Serverless HTTP API, MTGTop8 scraper, Scryfall card sync, Moxfield proxy, daily table backup timer, remote MCP server | Python 3.11, Azure Functions, Azure Table/Queue/Blob Storage, `httpx` |
| **`lattice_infra`** | Cloud infrastructure provisioning and security policies | Terraform (Azure Storage, Functions, Key Vault, APIM Consumption, Entra ID OIDC, Cloudflare DNS) |

---

## Architecture Overview

```mermaid
flowchart TD
    Browser["Browser PWA (SvelteKit Static)"]
    IDB["IndexedDB Outbox & Card Cache"]
    CF["Cloudflare Edge (CSP, HSTS, SPA Fallback)"]
    WebStorage[("Azure Storage $web")]

    subgraph APIM["Azure API Management (lattice.azure-api.net)"]
        Strip["Strip Spoofable Identity Headers"]
        Auth["Validate Discord HS256 JWT or Forward lat_live_ API Token"]
        CORS["Strict Origin CORS + Security Headers"]
        Strip --> Auth --> CORS
    end

    subgraph Compute["Azure Functions (lattice-functions-prod, APIM IP-Restricted)"]
        API["HTTP APIs (Matrix, Matches, Tournaments, Decklists, Moxfield Proxy, Meta, Admin)"]
        MCP["MCP JSON-RPC 2.0 (/mcp)"]
        Timers["Scheduled Pipelines (Scryfall Cards, MTGTop8 Meta, Table Backups)"]
    end

    subgraph Storage["Azure Storage (latticedatastore)"]
        Tables[("10 Storage Tables\n(usermatches, formatmatches, usertournaments, pilotdecklists, ...)")]
        Queues[["mtgtop8deckparse Queue"]]
        Blobs[("Blob Storage\n(card-dictionary, table-backups)")]
    end

    Browser <-->|"Offline Queue & Optimistic Matrix"| IDB
    Browser -->|"Static Assets"| CF --> WebStorage
    Browser -->|"REST /api/* & /auth/*"| Strip
    MCPClient["Gemini CLI / Claude / Cursor"] -->|"Bearer lat_live_..."| Strip
    CORS --> API & MCP
    API & MCP & Timers --> Tables & Queues & Blobs
```

### Dual-Token Authentication & Offline Match Flow

```mermaid
sequenceDiagram
    actor Pilot
    participant PWA as SvelteKit PWA
    participant IDB as IndexedDB Outbox
    participant APIM as Azure APIM
    participant Fn as Azure Functions

    Pilot->>PWA: Log round result (2-1, On Play, Observed Cards)
    alt Offline or Unreachable
        PWA->>IDB: Queue match with client_id
        PWA->>PWA: Project optimistically into Matrix UI
        Note over PWA,APIM: Online event / reconnect triggers batch flush
        IDB->>APIM: POST /api/matches (batch)
    else Online
        PWA->>APIM: POST /api/matches (Bearer JWT)
    end
    APIM->>APIM: Validate HS256 JWT & strip client-supplied identity headers
    APIM->>Fn: Forward verified user context
    Fn->>Fn: Idempotent client_id check & auto-attach active tournament
    Fn-->>PWA: Canonical MatchRecord (dual-written to usermatches + formatmatches)
```

---

## Key Features & Routes

| Route | Description |
| :--- | :--- |
| `/` | **Matchup Matrix**: Field-weighted win rates (`P_field`), Field Coverage %, Execution Spread, My Data / Community / Pilot Delta (`Δ_pilot`) views, 5-tier diverging heatmap, Bayesian smoothing (`k=4`), personal tournament & cross-player **Major Event** room meta filtering (`?tournament=`, `?major_event=`), Markdown exporter, and click-through diagnostic drawer with Game 1 vs. Post-Board (`G2/G3`) splits, inline match editing, and active sideboard plan display. |
| `/events` | **Events & Tournaments**: Start/end live tournaments (auto-attaching rounds logged via the UI or MCP), edit event metadata & attached rounds inline, link tournaments to admin-defined **Major Events**, record historical events, retroactively attach or detach matches, jump to filtered Matrix views, and copy per-event Markdown reports. |
| `/decks` | **Decklists**: Manage versioned 75-card builds, import plaintext MTGO/MTGTop8 lists or fetch directly from **Moxfield URLs/IDs** via server-side proxy (`/api/decklists/moxfield`), re-sync Moxfield sources, inspect parent-revision Package Diffs, author per-matchup **Sideboard Plans**, and explore format-wide **Card Impact** (`Δ_inclusion` / `Δ_nemesis`) with rolling win-rate & deck-version trend charts. |
| `/log` | **Rapid Match Logger**: Tournament-floor 4-tap result logger with active tournament auto-selection, collapsible pre-round **Sideboard Plan** reference, round number and Game 1 outcome (`won_g1`) tracking, Scryfall-backed offline opponent tech and pilot notable card autocomplete, and IndexedDB queueing. |
| `/meta` | **Metagame Explorer**: Live MTGTop8 archetype breakdowns, 2-week vs. 2-month momentum (`2w Trend`), macro shares (Aggro / Control / Combo), and staple card inclusion rates for Premodern and Legacy. |
| `/account` | **Account Settings**: Set default format, mint/revoke `lat_live_` MCP API tokens, copy client setup presets, export tournament Markdown reports, **Export Full Ledger (JSON / CSV)** & **Import Matches (CSV)**, and permanently delete your account (**Danger Zone**). |
| `/about` | Platform overview, metric formulas, privacy guarantees, and remote MCP tool reference (`11` tools). |
| `/admin` | Admin Console (Overview, System Health, Archetypes, Major Events, Pilot Directory, Announcement Banner) for MTGTop8 metagame sync triggers, unmapped archetype alias mapping, canonical Major Events, and site-wide banners. |
| `/demo` | Self-contained sandbox seeded with realistic Premodern and Legacy data, local round logging, active/completed demo tournaments, Major Events, sideboard plans, and matchup diagnostics (no login required). |

---

## Remote MCP Tools (`/mcp`)

Authenticated via `Authorization: Bearer lat_live_<token>` over Streamable HTTP JSON-RPC 2.0 at `https://lattice.azure-api.net/mcp` (`11` tools):

1. `get_metagame_snapshot` — MTGTop8 archetype shares and staple inclusion rates.
2. `get_performance_matrix` — Personal, Community, or Pilot Delta matchup grid (`tournament_id` and `major_event_id` filters supported).
3. `list_tournaments` — Active and completed tournaments with computed W-L-D stats and canonical `major_events`.
4. `manage_tournament` — Start, update, or end tournament sessions.
5. `log_match_result` — Idempotent match logging with archetype/card resolution, `won_g1`, `pilot_notable_cards`, and optional `tournament_id` / `round_number`.
6. `update_match_result` — Edit an existing logged match across personal and community tables.
7. `delete_match_result` — Delete a logged match from personal and community tables.
8. `diagnose_matchup` — Chronological history, play/draw & Game 1 vs. post-board splits, active sideboard plan, inclusion deltas, and nemesis tech.
9. `analyze_card_impact` — Package-guarded card inclusion impact across decklist revisions.
10. `get_decklists` — List saved 75-card builds, package diffs, and sideboard plans.
11. `get_sideboard_plan` — Retrieve the active or specified decklist's `+In` / `-Out` sideboard plan for a pairing.

---

## Project Structure

```text
src/
├── app.html                        # Root HTML shell + pre-paint theme-init script
├── lib/
│   ├── api.ts                      # Typed REST client (JWT auth, Matrix, Tournaments, Moxfield, Admin)
│   ├── components/
│   │   ├── account/                # AccountPreferencesTab, AccountIdentityTab, DeleteAccountModal, McpTokenManager, McpSetupGuide, MarkdownReportExporter
│   │   ├── brand/                  # Logo.svelte (Matrix Diamond SVG), DemoBanner.svelte
│   │   ├── decks/                  # DeckImportModal, DeckVersionRail, PackageDiffPlate, SideboardPlansEditor, CardImpactPanel
│   │   ├── layout/                 # Navbar.svelte, Footer.svelte, Banner.svelte, ThemeToggle.svelte, OutboxPopover.svelte, DiscordInviteModal.svelte
│   │   ├── logging/                # QuickLogForm.svelte, QuickLogModal.svelte, OfflineCardAutocomplete.svelte
│   │   ├── matrix/                 # MatrixTable.svelte, MatrixMobileCards.svelte, MatrixToolbar.svelte, KpiStrip.svelte, MatchupDrawer.svelte
│   │   └── meta/                   # MacroDistributionBar.svelte, MetaArchetypeTable.svelte
│   ├── data/demoData.ts            # Seeded Premodern matrix, decklists, demo tournaments, and diagnostics
│   ├── offline/                    # IndexedDB match outbox + optimistic projection & local Scryfall card index
│   ├── stores/                     # Reactive stores (format, theme, demoMode, auth, tournaments, outbox, toasts)
│   ├── styles/theme.css            # Mycosynth Lattice tokens (Mineral Platinum / Obsidian Steel, Teal, 5-tier heatmap)
│   ├── types/lattice.ts            # TypeScript API and domain models
│   └── utils/                      # decklist parser/diff, metrics & heatmap helpers, Markdown report generator
└── routes/                         # SvelteKit pages (+page, demo, events, decks, log, meta, account, about, admin, login, callback)
```

---

## Local Development & Verification

All frontend tooling can run natively (Node 20/22) or inside an isolated `node:22-slim` container:

```bash
# Install dependencies
npm ci

# Format, typecheck, unit test (Vitest), and static production build
npx prettier --write src/
npm run check
npm run test
npm run build
```

Docker one-liner (used when Node is not installed on the host):

```bash
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD":/app -w /app node:22-slim \
  bash -c "npm run check && npm run test && npm run build"
```

### Build Configuration (`vite.config.ts` & Env Vars)

* `VITE_API_BASE_URL` defaults to `https://lattice.azure-api.net`.
* Static output is emitted to `build/` via `@sveltejs/adapter-static` with PWA service-worker assets (`manifest.webmanifest`, `sw.js`, workbox precache).

---

## CI/CD Deployment

Pushes to `main` trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Runs `npm ci`, `npm run check`, `npm run test`, and `npm run build` (`VITE_API_BASE_URL=https://lattice.azure-api.net`).
2. Authenticates to Azure via Entra ID OIDC federated credentials (`azure/login@v2`).
3. Uploads `build/` to Azure Storage `$web` (`latticecityoftraitorscom`) with explicit cache-control policies (`no-cache` on HTML/`sw.js`/`manifest.webmanifest` and immutable 1-year caching on `_app/immutable/*`).
