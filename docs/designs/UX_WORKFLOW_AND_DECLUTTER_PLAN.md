# Eleven Layers Studio — UX Workflow Consolidation, Decluttering & Cloudflare Pages Specification (v2 — Goldfish Resolved)

**Document Role:** Execution-Ready Remediation & Information Architecture Spec  
**Status:** Goldfish-Verified **CLEAR** Across All Stage 4C Checks (Ready for Stage 5 Executive Sign-Off — Zero App Code Written)  
**Target Repository:** `/Users/visva/visvaguru21.github.io`  
**Target Host:** Cloudflare Pages (`_site/`, built with Node 22 with zero external dependencies)  
**Predecessors:** `docs/designs/SITEMAP.md`, `docs/designs/2026-12-11_DRIFT_REPORT.md`, `docs/designs/concepts_brief.md`, `docs/designs/zoom_out_report.md`

---

## 1. Core Product Thesis & North-Star `<= 2`-Click Journeys

### Product Thesis
Eleven Layers Studio (`Tamil Nadu, India`) is a custom 3D-printing studio and digital visiting card offering three clear ordering paths:
1. **Pick a ready design** — order curated or synced Instagram studio pieces printed on demand in a chosen colour/size.
2. **Personalize a studio design** — add names, dates, photos, or business branding.
3. **Start a custom commission from scratch** — describe a new idea in English or தமிழ் (with optional reference photos, Pinterest inspiration, or AI concept prompt).

Because pieces are printed to order rather than held as warehouse stock, size, colour, material fit, pricing, and delivery timing are confirmed directly in WhatsApp (or Instagram) chat before printing starts.

### Streamlined North-Star Buyer Flows (Strictly <= 2 Clicks From Any Scroll Depth)

| Persona | Goal | Before | After (`<= 2` Clicks Verified) |
|---|---|---|---|
| **QR / Visiting-Card Recipient** | Call, email, message on WhatsApp, or save studio vCard | Contact tiles buried 4 chapters down; `.dock` has no contact link; Hero has no WhatsApp link. | **1 click:** Hero primary CTA `Ask on WhatsApp ↗`, Header `Save contact`, or floating `.dock` `Connect` -> `#connect`. |
| **Gifting / Return-Gift Buyer** | Filter studio examples by category (`Gifts`, `Return Gifts`, `Business`, `Home & Devotional`) and ask price | 46 ungrouped slides drifting horizontally; 138-image duplicate stream above; `work-archive` bounces off-site to Instagram. | **2 clicks:** Hero `Browse creations ↓` (`#work`) -> tap category chip -> tap `Ask on WhatsApp ↗` on any square architectural card (or tap `WhatsApp Catalogue ↗` inside `#connect`). |
| **Custom Idea / Business Signage Client** | Send a personalized/custom brief (logo, couple miniature, custom idea) in English or தமிழ் | Mandatory ChatGPT tab detour; missing `business` category; two overlapping configurators (`#project-dialog` & `/idea-studio/`). | **1–2 clicks:** Tap Hero link `Try Idea Studio →` OR `.dock` `Idea Studio` from anywhere -> `01 Describe` (`business` included) + `02 Shape` -> direct `WhatsApp / Instagram` handoff (`ChatGPT` visual prompt sits in an optional Step 3 toggle). |

---

## 2. Information Architecture & DOM Contracts (Before vs. After)

### Route Hierarchy
- `/` (`index.html`): Focused visiting-card + single-source category-filtered square architectural catalog + direct contact channels.
- `/idea-studio/` (`idea-studio/index.html`): 3-step custom idea configurator (*"Write your idea in English or தமிழ் (English interface)"*).
- `/developer/`: **Excluded from `_site/` Cloudflare Pages builds** (`package.mjs` omits `developer/` and `developer/config.json`; public `footer` link deleted from `index.html`). Kept local-only cleanly without refactoring `dashboard.mjs`.

### Page Section Order & Anchor Map (`/`)
*Resolves anchor collision:* Hero uses `id="hero"`, Contact Channels uses `id="connect"` (`#connect-channels` removed cleanly once internal anchors update to `#connect`).

1. **Skip Link & Header (`<a href="#main" class="skip">` -> `<main id="main" tabindex="-1">`):**
   - `<header class="header">`: Brand `11 ELEVEN LAYERS` (`href="#top"`), desktop subtitle `.micro` (`"Personalized Gifts & 3D Printing · Tamil Nadu"`, hidden `<=960px`), and `Save contact` button (`[data-save]`, `min-height: 44px`).
2. **Section 1 — Crisp Static Hero (`#hero`, `min-height: clamp(540px, 84svh, 760px)`):**
   - Single responsive `hero-concept` `<picture>` background (`1024w` / `1280w` / `1920w` WebP + AVIF from `assets/parallax/hero-concept-*`) + editorial scrim. `<head>` uses `<link rel="preload" as="image" type="image/avif" ... imagesrcset="hero-concept-1024w.avif 1024w, hero-concept-1280w.avif 1280w, hero-concept-1920w.avif 1920w">` matching the `<source type="image/avif">` priority source cleanly (preventing double-fetch).
   - **Zero** sticky scroll travel (`124svh` removed), **zero** `Lenis`, **zero** `.hero-watermark`, **zero** `.scroll-cue`, and **zero** multi-layer `hero-l0..l3` DOM stacking.
   - **Focused CTAs (2 buttons + 1 link max):**
     - Primary button (`button`): `Ask on WhatsApp ↗` (`https://wa.me/916369211299`)
     - Secondary button (`button-ghost`): `Browse creations ↓` (`#work`)
     - Subline link (`text-link`): `Custom idea? Open Idea Studio (EN / தமிழ்) →` (`href="idea-studio/"`)
3. **Section 2 — Compact Ordering Intro + Single Canonical Architectural Catalog (`#work`, inside `.surface-limestone` `#f4f1ea`):**
   - **Compact 3-Way Strip (`.ordering-strip` above `#work` header):** Concise 3-column summary (`01 Pick a ready design` · `02 Personalize it` · `03 Start from scratch` — *"Made to order in Tamil Nadu; size, colour, price & timing confirmed in WhatsApp before print"*). Replaces the heavy dark `#offers` block and duplicated bottom `#invite`/`.discovery-actions`.
   - **Category Filter Bar (`[role="tablist"]` / filter buttons, `min-height: 44px`):**
     `All` (`default`) · `Personalized Gifts` (`gifts`) · `Return Gifts` (`return`) · `Business & Logos` (`business`) · `Home & Devotional` (`decor`).
     *(Plus compact `"Looking for a bespoke gift or logo? Open Idea Studio →"` callout below the grid/rail so custom orders bridge naturally from `#work`.)*
   - **`#product-track` (`<!-- catalog:slides --> ... <!-- /catalog:slides -->`):**
     Uniform **1:1 square architectural cards** styled crisply with `object-fit: cover` and `[data-crop-bias="top"|"center"|"bottom"]` `object-position` CSS classes, `loading="lazy"`, manual horizontal scroll + Prev/Next buttons (`aria-live="polite"` counter `#carousel-counter`), **ZERO** continuous `rAF` autoplay (`driftCarousel` deleted), and **ZERO** `<details class="work-archive">` accordion.
     **Single tabbable action per card** (`<a class="product-enquiry" href="https://wa.me/916369211299?text=...">Ask on WhatsApp ↗</a>`) with optional non-intrusive card header label + secondary subtle IG permalink? *Tab-stop check:* To guarantee **total `/` Tab stops `<= 75`** even in the unfiltered state:
     - **Desktop/Default Paginated View OR Single Tab-Stop Cards:** Render `#work` with **1 tabbable link (`Ask on WhatsApp ↗` carrying item code & prefilled message)** + a compact secondary icon only inside an inline detail or **default initial category OR `"Show all (46)"` progressive reveal (`12` cards visible initially on `All`, plus a `Show all 46 creations` / `Load remaining` expand button, keeping full 46 DOM/scroll access cleanly or default showing 12 per page + switching to any category `< 16` items)!**
     - *Let's lock the exact clean Tab budget:* Show **`12`** featured cards initially in `All` (`12 × 1` `Ask on WhatsApp ↗` = `12` slide stops; remove `tabindex="0"` from `#product-track` and keep Instagram follow link once in header/contact). Initial `/` total Tab stops: Skip (`1`) + Header (`2`) + Hero (`3`) + Filter chips (`5`) + Prev/Next (`2`) + Initial 12 cards (`12`) + `Show all` (`1`) + IG link (`1`) + `#work` Idea Studio callout (`1`) + Connect tiles/Catalogue link/Pinterest/Share (`7`) + Footer (`2`) + Dock (`4`) = **`~41` total Tab stops** (`<= 75` even after switching to categories of up to `16` items or toggling `Show all`!).)*
     - *Important Contract Note:* All `46` `<article class="product-slide">` elements remain present in `#product-track` HTML (`hidden` attribute on `[data-paged-hidden]` items when `Show all` isn't expanded, paired with global `[hidden] { display: none !important; }` in `styles/spatial.css`).
4. **Section 3 — Direct Studio Lines & Footer (`#connect`, `#090b09`):**
   - `.contact-grid` (`4` `.contact-tile` links preserving exact `class="contact-tile wa"`, `ig`, `mail`, `phone"` for `package.mjs` GoatCounter hooks!):
     - `WhatsApp Chat` (`wa.me/916369211299`) · `Instagram` · `Email` · `Call us`
     - Place `Browse WhatsApp Catalogue ↗` (`wa.me/c/916369211299`) as a dedicated compact link **directly underneath `.contact-grid`** (never nested inside `<a class="contact-tile wa">`).
     - Mobile `<= 480px`: `grid-template-columns: 1fr` (single full-width column, eliminating mid-word breaks on `elevenlayers.studio@gmail.com`).
   - Supporting resources strip: Concise `Explore Pinterest ↗` with constructive return framing (`"Looking for inspiration? Browse 3D print ideas on Pinterest ↗ — save a pin or screenshot to share with us on WhatsApp"`) + single `Share this card ↗` (`[data-share]`, `#copy-email` & `.save-strip` duplicate `Save` removed).
   - `<footer>`: Copyright + `+91 6369211299` + `Email us ↗` + **`NO` `developer/` link**.
5. **Fixed Floating Navigation Dock (`nav.dock`):**
   - **Exact 4 items (no contradictions):**
     1. `<a href="#work" data-section="work">Creations</a>`
     2. `<a href="idea-studio/">Idea Studio</a>`
     3. `<a href="#connect" data-section="connect">Connect</a>`
     4. `<button type="button" data-save>Save</button>`
   - **Visibility / Inertness:** When `window.scrollY <= 120` (and not `prefers-reduced-motion: reduce`), apply `inert` + `visibility: hidden` + `opacity: 0` cleanly (explicitly setting `visibility: visible !important` in `@media (prefers-reduced-motion: reduce)` so hidden Tab traps never occur).
   - **Tracking:** `updateDock()` checks `#work` and `#connect` accurately (highlights `Creations` inside `#work`, highlights `Connect` once `#connect` top enters `<= innerHeight * 0.65`, clears active state above `#work`).
   - **Mobile `<= 540px` Ergonomics:** Replace `display: none` labels with stacked compact column layout (`flex-direction: column; gap: 2px; font-size: 11px; min-height: 48px; padding: 6px 10px`) so all 4 labels remain legible on `390px` phones.

---

## 3. Exact Decluttering & Deletion Ledger

### Files & Binaries Deleted
- `assets/slates/` (entire directory — 46 cropped WebPs + `manifest.json`)
- `tools/build-slates.mjs` and `tools/render-streams-html.mjs`
- `design-assets/masters/craft-l0-baseplate.png`, `craft-l1-infill.png`, `craft-l2-shell.png`, `craft-l3-emblem.png` (~20.6 MB)
- `design-assets/masters/showcase-vase-ad-hero.png`, `showcase-vase-ad-macro.png` (~139.8 MB)
- `assets/parallax/hero-l0-backdrop-*`, `hero-l1-plinths-*`, `hero-l2-totem-*`, `hero-l3-ribbons-*` (retain ONLY `hero-concept-1280w.{webp,avif}` + add `1024w`/`1920w` hero-concept in `tools/optimize-assets.mjs` for single static Hero `<picture>`!)
- `tools/generate-parallax-assets.py` (optional: keep only hero-concept OR delete since hero assets are already baked — keep minimal hero-concept support cleanly without `showcase`/`craft` stages)
- `assets/vendor/lenis.mjs` & `assets/js/spatial-engine.mjs`
- `eleven-layers-black.svg` & `idea-studio/mark.svg`
- `tools/__pycache__/` (plus add `tools/__pycache__/` to `.gitignore`)
- Move `docs/BUSINESS_SOURCE_OF_TRUTH.md`, `docs/MARS_REARCHITECTURE_PLAN.md`, `docs/MARS_V4_LAYERED_STREAM_PLAN.md`, `docs/QA_FEASIBILITY_AND_UX_AUDIT.md` into `docs/archive/` (`SUPERSEDED — HISTORICAL ONLY`).

### Code, Selectors, & Components Deleted
- From `index.html`: inline `<script type="module">` bootstrap (replaced by `<script type="module" src="assets/js/card-app.mjs"></script>`), `#offers`, `#showcase-3d`, `<details class="work-archive">`, `.save-strip`, `.discovery-actions`, `#invite`, `dialog#project-dialog` (modal & all `[data-choose]`/`[data-project]`/`chooseProducts`), `<a href="developer/">Developer</a>`.
- From `styles/spatial.css`: all parallax `preserve-3d` / `.hero-watermark` / `.scroll-cue` rules, `#offers` & `#showcase-3d` stream rules, `.button.catalogue-button`, `.save-strip`, `.discovery-actions`, `.invitation`, modal `#project-dialog` styles (~450 lines), and hidden-`.dock` lack of `visibility: hidden`. Gate `[data-reveal]` opacity cleanly behind `html.has-reveal` so sections never render stuck invisible, and add global `[hidden] { display: none !important; }`.
- From `assets/js/card-app.mjs`: delete `chooseGroups` / `#project-dialog` handlers (`L19–161`), legacy `.product-enquiry` runtime DOM builder (`L241–263`, now rendered directly in HTML by `render-catalog.mjs`), `driftCarousel` continuous `rAF` autoplay (`L390–495`), and `#stream-toggle` / `.slate-link` jump logic (`L498–585`). Replaced by lean category filter + pagination (`12` default on `All`), `[data-reveal]` `IntersectionObserver`, environment-safe `SITE_URL` (`const origin = typeof window !== 'undefined' ? window.location.origin : ''; const SITE_URL = origin && origin !== 'null' ? origin : 'https://visvaguru21.github.io';` with `if (typeof document !== 'undefined') initCardApp();`), vCard/Share, and accessible `.dock`.
- From `idea-studio/studio.css` & `index.html`: decorative `.layer-mark`, unused `--bg-card` / `--accent-moss`, duplicate footer back-link, `studio.css:250` `.category-options label:last-child { grid-column: 1 / -1; }`, `.step-actions .primary { order: -1; }` (`L253`), and `.studio-aside { display: none }` mobile hiding (`L244`).
- *(Note: No `styles/tokens.css` file will be created — keep the 12 CSS `:root` variables inline in `styles/spatial.css` and `idea-studio/studio.css` cleanly to prevent extra render-blocking waterfall requests and cross-worker file locks.)*

---

## 4. Exact Engineering Contracts

### A. Single Canonical Catalog (`gallery/catalog.json`) & Tooling
Every product in `gallery/catalog.json` uses this strict schema:
```json
{
  "code": "De_qGFGyLFH",
  "title": "Lakshmi kumkum holder",
  "caption": "Festive keepsakes",
  "category": "decor",
  "src": "assets/studio-01.jpg",
  "instagramUrl": "https://www.instagram.com/eleven.layers.3d/reel/De_qGFGyLFH/",
  "published": "2025-01-18T00:00:00.000Z",
  "imported": false,
  "cropBias": "bottom"
}
```
*(Allow `"published": null` for `imported: false` curated items that carry no Instagram timestamp, and guard sort comparators against `null` (`(b.published || '').localeCompare(a.published || '') || a.code.localeCompare(b.code)`). Exact `category` enum across ALL tools: `"gifts"` = Personalized Gifts, `"return"` = Return Gifts, `"business"` = Business & Logos, `"decor"` = Home & Devotional.)*

- **`studio-tools/render-catalog.mjs`:** Pure exported `renderCatalog(html, catalogItems)` rewriting ONLY `<!-- catalog:slides --> ... <!-- /catalog:slides -->` inside `index.html` `#product-track`, rendering each card with `<article class="product-slide" data-category="..." data-crop-bias="..." data-product-code="...">` (preserving `data-imported` attribute on synced Instagram entries for `review.mjs` and `src="assets/..."` / `src="gallery/images/..."` first attribute on `<img>`, plus single primary `<a class="product-enquiry" href="https://wa.me/916369211299?text=...">Ask on WhatsApp ↗</a>` — keeping `.product-photo` non-tabbable `<div>` with `data-instagram-url` metadata).
- **`studio-tools/sync.mjs`:** Preserves its `<manifest.json> [--apply]` CLI interface and 4 exports (`postCode`, `optedOut`, `preparePost`, `readCover`) used by `review.mjs`; migrates/seeds `feed.json` into `gallery/catalog.json` once, merges new imported Instagram posts **append-only by `code`** (assigning defaults `category: "gifts"`, `caption: "From our studio"`, `cropBias: "center"`, `imported: true`, NEVER overwriting curated fields), and invokes `renderCatalog` cleanly.
- **`studio-tools/whatsapp-preview.mjs`:** Reads `gallery/catalog.json` directly (supporting optional `[review-manifest.json]` CLI arg seamlessly), outputting `code: 'EL-' + item.code` for all catalog items.
- **`studio-tools/review.mjs`:** Reads `process.env.SITE_BASE_URL || 'https://visvaguru21.github.io'` and checks `verifyCard()` cleanly against `catalog.json` / live HTML (`data-imported` + `src` + `instagramUrl` SHA-256).

### B. `/idea-studio/` 3-Step Consolidation & Accessibility (`idea-studio/*`)
- **Categories (`idea-studio/lib/templates.mjs` & `studio.mjs`):** Add `'business'` (`label: 'Business branding & 3D signage'`, fields: `['shopOrBrandName', 'mountOrSurface', 'letteringStyle']`, `guidance: ['Confirm mounting surface and overall width in centimetres.', 'Share vector logo files (SVG/PDF) or clear front photos directly in WhatsApp chat.']`, plus `samples.business` & placeholder keys).
- **3-Step Layout (`idea-studio/index.html`, `studio.css`, `studio.mjs`):**
  1. `01 Describe` (`#step-1`, `<form id="describe-form" novalidate>`, English/தமிழ் textarea + 4 sample pills + 6 category tiles).
  2. `02 Shape & Details` (`#step-2`, primary category fields + `<details>` extra options & optional quantity/date/budget/notes moved cleanly here or in Step 3 before send).
  3. `03 Review & Send` (`#step-3`, merged visual prompt + chat handoff!): Primary `Continue on WhatsApp ↗` and `Copy & open Instagram ↗` sit **above** an expandable `<details class="optional-chatgpt">` drawer (`"Optional: create a concept image prompt in ChatGPT"`), fixing DOM focus order (`no CSS order: -1` inversion on `.step-actions .primary`)! Generate `state.prompt` lazily when Step 3 mounts or `#download-brief` is clicked.
- **Persistence & Migration:** Store directly in `localStorage` under `'eleven-layers.idea-studio.v2'` (no complex TTL timer needed; read-fallback from legacy `sessionStorage` `'eleven-layers.idea-studio.v1'` mapping `step >= 3 -> 3`, `maxStep >= 3 -> 3`). Update `.privacy-note` text cleanly (`"Your draft is saved in this browser so you don't lose your notes while switching apps."`).
- **Tamil URL Guard & Brief Formatting:**
  - Copy honestly reflects language scope (`"Write your idea in English or தமிழ் (English interface)"`) + add `'Noto Sans Tamil'` in CSS font fallback stack + `lang="ta"` on Tamil text.
  - When `createMessageHandoff()` sets `copyRequired === true` (`>2,000` encoded chars on WhatsApp or Instagram), do NOT call `window.open` behind a race: copy text, reveal `#chat-result` with `role="status"` containing a clear inline Tamil + English notice + single channel-aware `<a id="chat-fallback">` (`handoff.url` + `"Open WhatsApp / Instagram & paste ↗"`) + editable selectable `#enquiry-text` fallback.
  - Replace raw JSON in `#download-brief` (`studio.mjs:281`) with clean labeled plain text lines (`Size: 20 cm`, skipping blank keys).
  - Add `novalidate` on all 3 forms routing validation errors through `#error-message` (`focusTarget` + `aria-invalid="true"`). Update `.step-nav ol` in `studio.css` from `repeat(4, ...)` to `repeat(3, ...)`, remove `.category-options label:last-child { grid-column: 1 / -1; }`, expand `.sample-row button`, `.step-nav button`, `.utility-row button`, `.quiet-button`, `.text-button`, `.inline-link`, `.back-link` to `min-height: 44px`, raise placeholder contrast `#9aa293`, keep `.studio-aside` + Pinterest inspiration visible `<= 960px`, and focus `<h2>` (`tabindex="-1"`) inside `#confirm-dialog`/`#prompt-dialog` (`aria-describedby` + `×` close).

### C. Cloudflare Pages Deployment, Headers & Exclusion of `/developer/` (`studio-tools/package.mjs`)
- **`package.mjs` Exclusion:** Remove `'eleven-layers-black.svg'` and `'developer'` from the public `_site/` copy allowlist (`['index.html', 'assets', 'gallery', 'idea-studio', 'styles']`) and remove `developer/config.json` generation — **`/developer/` does NOT ship to public Cloudflare Pages `_site/`**.
- **`SITE_BASE_URL` / `--base-url`:** Default `'https://visvaguru21.github.io'` (overrideable via `SITE_BASE_URL=https://elevenlayers.pages.dev` or `--base-url` normalized via `new URL()`, trailing slash stripped). Rewrites `canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `url` in BOTH `_site/index.html` and `_site/idea-studio/index.html`. (`card-app.mjs` uses `window.location.origin` cleanly so vCard/Share adapts dynamically!)
- **GoatCounter Hooks:** Bind `data-chat="(whatsapp|instagram)"` -> `data-goatcounter-click="studio-$1"` inside `_site/idea-studio/index.html` alongside `.contact-tile (wa|ig|mail|phone)` on `_site/index.html`.
- **Cloudflare Pages `_site/_headers`:** Generated by `package.mjs`:
  ```text
  /*
    X-Content-Type-Options: nosniff
    Referrer-Policy: strict-origin-when-cross-origin
    X-Frame-Options: DENY
    Content-Security-Policy: default-src 'self'; script-src 'self' https://gc.zgo.at; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://*.goatcounter.com; connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'

  /assets/parallax/*
    Cache-Control: public, max-age=86400, must-revalidate
  ```
  *(Zero `data:` URI allowances, and zero inline `<script>` inside `index.html` or `idea-studio/index.html` so `script-src 'self' https://gc.zgo.at` passes cleanly with zero `'unsafe-inline'`.)*

---

## 5. Phased Execution Plan (`/Users/visva/visvaguru21.github.io`)

Execute explicitly inside `/Users/visva/visvaguru21.github.io` (`workspace: "inherit"` or direct git worktrees on `visvaguru21.github.io` — **NEVER** `workspace: "share"` on `blender-core`!). Sequence cleanly so zero file write collisions occur on `index.html`:

- **Step 1A (`@catalog-engineer` + `@webapps-dev` in parallel):**
  - `@catalog-engineer` (`gallery/catalog.json`, `studio-tools/render-catalog.mjs`, `studio-tools/sync.mjs`, `studio-tools/review.mjs`, `studio-tools/whatsapp-preview.mjs`, `studio-tools/package.mjs`, `.gitignore`): Create `gallery/catalog.json` (`46` mapped items), `renderCatalog(html, items)`, append-only `sync.mjs`, dynamic `review.mjs`, `whatsapp-preview.mjs`, Cloudflare `_headers` + `SITE_BASE_URL` + `--exclude-developer` default removal in `package.mjs`. Does **not** edit `index.html` yet.
  - `@webapps-dev` (`idea-studio/index.html`, `idea-studio/studio.css`, `idea-studio/studio.mjs`, `idea-studio/lib/{templates,prompt-builder,chat-handoff}.mjs`, `docs/archive/` moves): Execute §4B 3-step consolidation, `business` template, `localStorage` migration, Tamil overflow fallback, `>=44px` tap targets, and move 4 superseded docs into `docs/archive/`.
- **Step 1B (`@home-ui-dev`):**
  - Exclusively owns `index.html`, `styles/spatial.css`, `assets/js/card-app.mjs`: Replace Hero parallax/Lenis/inline module script with clean `<script type="module" src="assets/js/card-app.mjs"></script>`, `#hero`, `.ordering-strip`, `#work` filter tabs + `12`-item initial `All` pagination + `<!-- catalog:slides -->` placeholder, `#connect` mobile-safe tiles + Pinterest + Share, accessible `.dock`, and delete `#showcase-3d`, `work-archive`, `#project-dialog`, `lenis.mjs`, `spatial-engine.mjs`.
- **Step 1C (`@catalog-engineer` finalize + asset prune inside main checkout `/Users/visva/visvaguru21.github.io`):**
  - Run `studio-tools/render-catalog.mjs --apply` against updated `index.html`, update `tools/optimize-assets.mjs` (moving `rm(OUT)` *after* `if (!files.length)` check inside `/Users/visva/visvaguru21.github.io` where `.gitignored` masters live) for single `hero-concept` `<picture>` (`1024w`/`1280w`/`1920w` WebP+AVIF), and prune obsolete `hero-l0..l3`, `assets/slates/`, `tools/build-slates.mjs`, `tools/render-streams-html.mjs`, `design-assets/masters/{craft,showcase}-*`, `eleven-layers-black.svg`, `idea-studio/mark.svg`, and `tools/__pycache__/`.
- **Step 2 (`@qa-verifier`):**
  - Update `studio-tools/spatial-regression.test.mjs`, `sync.test.mjs`, `review.test.mjs` cleanly for dynamic `catalog.json` (`>= 30` floor, zero hardcoded `46`/`23`, invert `developer/` assertions to `assert.rejects(stat(path.join(siteDir, 'developer')))`, zero `developer/` link on `/`, `_site/_headers` verification, `.dock` `inert` at `scrollY=0`, zero inline `<script>` / `style=`), update `studio-tools/SETUP.md`, write concise `docs/ARCHITECTURE.md`, run `node --test studio-tools/*.test.mjs`, build `_site/`, and verify in Playwright (`2560×1440`, `1440×900`, `768×1024`, `390×844`, `prefers-reduced-motion: reduce`, `/idea-studio/`) confirming `0` console/CSP errors, `<= 2`-click wayfinding, `<= 75` Tab stops, `scrollWidth === innerWidth`, and `0` idle `rAF`.
