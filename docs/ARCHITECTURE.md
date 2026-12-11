# Eleven Layers Studio — Architecture

Static, zero-dependency web application and Node 22 build pipeline targeting Cloudflare Pages (`_site/`).

## Route & Surface Map

| Route | Source | Purpose | Public `_site/` |
|---|---|---|---|
| `/` | `index.html`, `styles/spatial.css`, `assets/js/card-app.mjs` | Digital studio card, category-filtered catalog, direct studio lines | Yes |
| `/idea-studio/` | `idea-studio/index.html`, `studio.css`, `studio.mjs`, `lib/*.mjs` | 3-step custom idea configurator (EN / தமிழ்) with WhatsApp/Instagram handoff | Yes |
| `/developer/` | `developer/*` | Internal operator prompts & update helper | **Excluded** |

## Key Subsystems

### 1. Homepage (`/`)
- **Static Editorial Hero (`#hero`):** Single responsive `<picture>` (`hero-concept` `1024w` / `1280w` / `1920w` AVIF + WebP from `assets/parallax/manifest.json`) with direct `Ask on WhatsApp ↗`, `Browse creations ↓` (`#work`), and `Open Idea Studio →` CTAs.
- **Canonical Catalog (`#work`):** 3-way ordering strip (`.ordering-strip`), category filter tabs (`All`, `Personalized Gifts`, `Return Gifts`, `Business & Logos`, `Home & Devotional`), and square architectural cards rendered by `studio-tools/render-catalog.mjs` from `gallery/catalog.json`. Shows 12 cards initially on `All` with `#work-show-all` progressive expansion, zero continuous `rAF` loops, and `EL-<code>` WhatsApp prefill links.
- **Direct Studio Lines (`#connect`) & Quick Dock (`.dock`):** WhatsApp, Instagram, Email, Phone tiles, WhatsApp Catalogue link, Pinterest inspiration, Web Share / vCard (`[data-save]`, `[data-share]`), and a 4-item `.dock` (`inert` at `scrollY <= 120`, active section tracking for `#work` and `#connect`, always visible under `prefers-reduced-motion: reduce`).

### 2. Idea Studio (`/idea-studio/`)
- **3-Step Flow:** `01 Describe` (`#step-1`, including `business` branding/signage) → `02 Shape & Details` (`#step-2`, dynamic fields + optional order details) → `03 Review & Send` (`#step-3`, primary WhatsApp/Instagram handoff above an optional collapsed `<details class="optional-chatgpt">` prompt builder).
- **Persistence & Safeguards:** Drafts persist in `localStorage` (`eleven-layers.idea-studio.v2`) with automatic migration from legacy `sessionStorage` (`eleven-layers.idea-studio.v1`). Briefs exceeding `2,000` encoded URL characters trigger copy + `#chat-result` / `#chat-fallback` bilingual notice (`role="status"`). `#download-brief` exports plain-text `.txt` briefs.

### 3. Build, Sync & Security (`studio-tools/`)
- **`gallery/catalog.json`:** Single source of truth for studio items (`gifts`, `return`, `business`, `decor`).
- **`studio-tools/sync.mjs` & `render-catalog.mjs`:** Append-only Instagram ingestion (preserving curated metadata and null-safe date sorting) and idempotent HTML slide rendering.
- **`studio-tools/review.mjs` & `whatsapp-preview.mjs`:** Local review state machine, `SITE_BASE_URL` live verification (`verifyCard`), and `EL-<code>` catalog preview export.
- **`studio-tools/package.mjs`:** Builds `_site/` from public allowlist `['index.html', 'assets', 'gallery', 'idea-studio', 'styles']`, rewrites canonical/OG/JSON-LD URLs (`--base-url` / `SITE_BASE_URL`), injects optional GoatCounter hooks, and generates `_site/_headers` enforcing strict CSP (`script-src 'self' https://gc.zgo.at`, zero `'unsafe-inline'`, zero `data:` URIs) and cache headers for `/assets/parallax/*`.

## Verification Commands

```sh
node --test studio-tools/*.test.mjs
node studio-tools/package.mjs
node studio-tools/whatsapp-preview.mjs
```
