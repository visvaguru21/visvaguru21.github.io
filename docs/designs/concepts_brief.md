# Eleven Layers Studio — Stage 2 Multi-Lens Brainstorm & Concepts Brief

**Status:** Locked — Ready for Stage 3 Formal Specification (`docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md`)  
**Predecessors:** `docs/designs/SITEMAP.md`, `docs/designs/2026-12-11_DRIFT_REPORT.md`  
**Audit Lenses Synthesized:** UX & Ergonomics, Contrarian / YAGNI, Migration & Compatibility, Long-Term Tech Debt & Maintenance  
**Code Changes Made:** None (Strict No-Code Audit Phase)

### Locked Decisions (Owner Directives + Best-Option Synthesis)
- **Hero & First-Screen Priority (`T1` — Catalog-First with Direct 1-Tap Contact Access):** Replace `124svh` sticky scroll travel + `Lenis` wheel hijack with an immediate `85–100svh` static Obsidian hero (`hero-l0..l2` crisp single composition or CSS layers without scroll trap), adding direct `WhatsApp / Catalogue ↗`, `Help me choose`, and `Browse creations ↓` actions plus a 4-item `.dock` containing a direct `Connect` (`#connect-channels`) jump alongside `Top`/`Showcase`, `Creations`, and `Save`. Fix `.dock` hidden focus (`visibility: hidden` + `inert` toggle), Ch. 4 active tracking, and `<=540px` readable labels or tooltips.
- **Showcase & Catalog Consolidation (`T2` — Single JSON Source + Curated 2-Row Highlights + Category-Filtered `#work`):**
  - Replace hardcoded HTML product scraping across 5 tools with one canonical `gallery/catalog.json` rendered cleanly into `index.html`.
  - Delete `<details class="work-archive">` (50 off-site Instagram links) and continuous JS `22px/s` autoplay drift; upgrade `#work` with category filter tabs (`All`, `Personalized Gifts`, `Return Gifts`, `Business & Logos`, `Home & Devotional`) so visitors filter without 45 swipes.
  - Retain `#showcase-3d`'s approved 2-row square stream visual in a bounded, decoupled form: display **16–20 featured curated items** (`8–10` distinct products per opposing row, styled with clean CSS `aspect-ratio: 1/1; object-fit: cover` directly from existing images and matched by stable shortcode ID instead of mutable positional indices). Retire macOS-only `tools/build-slates.mjs` and `assets/slates/`, fixing CI portability and post #47 sync breakage.
- **Builder Separation & Optional ChatGPT Step (`T3` & `T4`):** Keep `#project-dialog` ("Help me choose") strictly for picking/customizing existing catalog items (include `[data-imported]` Instagram items, stack to 1-col on `390px` mobile, add 2,000-char URL guard + clipboard/fallback UI). Keep `/idea-studio/` strictly for net-new commissions: add the missing `business` category, make Step 3 external `chatgpt.com` prompt an optional branch rather than a blocking funnel gate, replace raw JSON in `Eleven_Layers_My_Idea.txt` with formatted plain text, improve Tamil UTF-8 >2,000-char handoff notices, fix Step 1 whitespace validation & WCAG accessibility targets, and wire GoatCounter analytics clicks cleanly in `studio-tools/package.mjs`.
- **Links, Exposure, & Cloudflare Pages (`T5` & `T6`):**
  - **Remove** the public `Developer` footer link from `index.html` (true leak). Keep `/developer/` unlinked (`noindex`) or restrict to local/unlisted access; remove orphaned CSS `.buttons a`.
  - **Keep** `Explore Pinterest ↗` as a supporting inspiration resource.
  - Prioritize on-site `Ask on WhatsApp ↗` conversion on product cards alongside secondary `Instagram ↗` credit links.
  - Target **Cloudflare Pages** deployment (`_headers` security/cache headers, clean static build via Node 22 only, parameterized canonical/OG URL in `package.mjs` supporting Cloudflare Pages domain, pruning `~160.4 MB` dead PNGs and unused SVGs `eleven-layers-black.svg` / `idea-studio/mark.svg`).

---

## 1. Core Findings Across All Four Goldfish Lenses

1. **Product Triplication & Upcoming Sync Breakage on `/`:**
   All 46 creations appear three separate times down the homepage: `#showcase-3d` (138 image nodes across two infinite-scroll marquee lanes), `#work` (46 carousel cards), and `<details class="work-archive">` (50 links to Instagram). Creating `#showcase-3d` as a manual `data-target-slide="0..45"` snapshot of `#work` broke automated Instagram syncing (`studio-tools/sync.mjs`): importing post #47 shifts every showcase click target off by one, leaves `assets/slates/` stale, and fails four hardcoded `46`/`23` assertions in `studio-tools/spatial-regression.test.mjs`. Adding one new product also requires local macOS-only tools (`tools/build-slates.mjs`) that cannot run in GitHub Actions.
2. **Digital Visiting Card vs. Visual Storefront Identity Conflict:**
   The page `<title>`, `<meta name="description">`, and footer describe `"Your digital studio card — Connect in one tap"`, yet WhatsApp Chat, Phone, Instagram, and Email sit four chapters below the fold (`#connect-channels`), WhatsApp Catalogue (`wa.me/c/916369211299`) appears only once as a small text link in `#showcase-3d`, and the `124svh` sticky Hero disables its own scroll parallax (`u = 0`) on phones (`<=960px`).
3. **Navigation, Keyboard, & Mobile Ergonomics Defects:**
   - Homepage keyboard traversal takes `174` Tab stops (`225` with the archive open).
   - `.dock` stays in Tab order while faded out at `scrollY <= 120` (no `visibility: hidden` or `inert`), hides all text labels on `<=540px` phones, omits any contact/WhatsApp target, and stays locked on `Creations` inside Chapter 4.
   - Mobile `390px` leaves `#project-dialog` examples in 3 cramped columns (`~97px` each) and splits `elevenlayers.studio@gmail.com` mid-word across 2-column `.contact-tile` tiles.
   - Selecting any creation in `#showcase-3d` skips vertical page scrolling in `card-app.mjs` when `lenis-active` is enabled, and `#stream-toggle` remains active under `prefers-reduced-motion: reduce`.
4. **Workflow Gaps in `#project-dialog` & `/idea-studio/`:**
   - `#project-dialog` filters out all 15 `[data-imported]` Instagram creations and lacks the `2,000`-character URL-length guard.
   - `/idea-studio/` omits a `business` (3D brand logo / signage) template, sends customers off-site to `chatgpt.com` as a mandatory Step 3 screen (relying on volatile tab `sessionStorage`), overflows the 2,000-character WhatsApp URL cap at ~200 Tamil characters, dumps raw empty JSON in `Eleven_Layers_My_Idea.txt`, and sends zero click events to GoatCounter because `studio-tools/package.mjs` only searches for `.contact-tile` classes.
5. **Leaks, Public Ops Tooling, & Orphaned Repository Weight:**
   - `index.html` exposes internal `/developer/` operations prompts and CI history in the public customer footer.
   - Two `"Explore Pinterest ↗"` links send undecided buyers off-site.
   - `design-assets/masters/` holds `~160.4 MB` of dead PNGs (`craft-l*`, `showcase-vase-ad-*`), two unused SVGs (`eleven-layers-black.svg`, `idea-studio/mark.svg`) ship to `_site/`, and four obsolete docs in `docs/` claim Cloudflare Pages (actual CI is GitHub Pages) or `#craft`/`assets/cutouts/`.

---

## 2. Element-by-Element Classification Ledger

### `[ESSENTIAL CORE]` (Keep & Strengthen)
- Brand identity (`11 ELEVEN LAYERS`), skip navigation (fix `#main` `tabindex="-1"`), `Save contact` vCard, and `Share` fallback chain.
- Plain-English offer clarity (custom gifts, return gifts, brand logos, home decor; quote & timing confirmed in WhatsApp before print).
- Direct contact actions (`wa.me/916369211299`, `wa.me/c/916369211299`, `instagram.com/eleven.layers.3d/`, `mailto:`, `tel:+916369211299`).
- Single source-of-truth product catalog with per-item `Ask on WhatsApp ↗`.
- Guided enquiry flow (`#project-dialog` and `/idea-studio/` English/தமிழ் builder -> WhatsApp/Instagram handoff with URL-length fallback).

### `[SIMPLIFY / CONSOLIDATE]` (Streamline & Merge)
- **`/` Top Screen & Hero (`#connect`):** Reduce multi-layer hero chrome/watermark/Lenis overhead where it obstructs mobile performance or delays above-the-fold contact/product clarity; pair clear offering statement with immediate action paths.
- **CTA & Utility Repetition:** Collapse `5` `[data-choose]`/`[data-project]` triggers to at most `1–2` deliberate touchpoints; consolidate `Save`, `Share`, and `Copy email` duplicates across Header, `.save-strip`, Footer, and `.dock`.
- **Navigation Dock (`.dock`):** Fix `visibility: hidden`/`inert` when hidden, fix active section detection in Chapter 4, restore mobile readability, and align destinations (including direct contact/WhatsApp if kept).
- **Single Product Catalog Architecture (`gallery/catalog.json` or DOM consolidation):** Eliminate the `3×` repetition across `#showcase-3d`, `#work`, and `work-archive`, decouple CI tests from hardcoded `46`/`23` numbers, and resolve CSS token duplication between `styles/spatial.css` `.surface-limestone` and `idea-studio/studio.css`.
- **`/idea-studio/` Steps 2–4:** Add `business` branding category; simplify Step 2 field density; fix Step 1 native vs JS validation conflict; replace raw JSON in `Eleven_Layers_My_Idea.txt`; improve Tamil >2,000-character fallback UX; add GoatCounter hooks in `package.mjs`.

### `[CLUTTER — PURGE]` (Delete Completely)
- Public footer link to `/developer/` (`index.html:317`) — keep route unlisted/bookmark-only or move tooling offline.
- External `Explore Pinterest ↗` buyer detours on `/` and `/idea-studio/`.
- `#invite` stacked banner duplicating `.discovery-actions` right above it.
- Unused artifacts & dead CSS/JS: `design-assets/masters/craft-l*.png` & `showcase-vase-ad-*.png` (~160.4 MB), unused `eleven-layers-black.svg` & `idea-studio/mark.svg` (stop shipping to `_site/`), `.button.catalogue-button`, `.discovery-card`, `layers-ready`, `.buttons a`, unused CSS variables, `--stream-duration` override.
- Obsolete `.scroll-cue`, `.contact-tile` 3D mouse-tilt/orbit jitter, and stale `docs/*.md` files (archive cleanly into `docs/archive/` once replaced).

*(Items whose keep-vs-cut depends on owner product preference—such as `#showcase-3d` marquee streams vs a single browsable `#work` grid, `Lenis` desktop smooth scroll + hero layers, `<details class="work-archive">`, mandatory ChatGPT Step 3 in `/idea-studio/`, and Cloudflare vs GitHub Pages target—are locked in Interactive Checkpoint 1 below.)*

---

## 3. Product & Architecture Trade-Offs (Interactive Checkpoint 1)

| # | Trade-Off Question | Option A | Option B | Option C |
|---|---|---|---|---|
| **T1** | **Homepage Priority Above & Below Hero** | **1-Tap Studio Card First:** Place direct `WhatsApp`, `Call`, `Instagram`, `Save Contact` tiles + `WhatsApp Catalogue` right after Hero, then product showcase. | **Catalog-First Storefront:** Keep Hero minimal -> product discovery -> WhatsApp/Contact tiles below, adding direct `WhatsApp / Catalogue` link in Hero + `.dock`. | — |
| **T2** | **46-Product Presentation & Parallax Scope** | **Consolidate to 1 Single Catalog (YAGNI Cut):** Remove `#showcase-3d` (138 imgs) & `work-archive` list; upgrade `#work` with category filter tabs (`All`, `Gifts`, `Return gifts`, `Business`, `Decor`), stop autoplay drift, and switch Hero parallax/Lenis to lightweight static Hero. | **Curated Highlights + Single Catalog:** Trim `#showcase-3d` to a fixed 8–12 signature spotlight (or rebuildable by stable shortcode ID, zero hardcoded `46`/`23` test limits) feeding a category-filtered `#work` gallery. | **Keep Full 2-Row Square Fast Streams as Primary Showcase:** Remove the `#work` 46-slide carousel & archive below it so `#showcase-3d` (paired with a simple detail sheet / direct WhatsApp action on click) is the ONLY product showcase on `/`. |
| **T3** | **Two Custom Configurators (`#project-dialog` Modal vs `/idea-studio/`)** | **Keep Both With Distinct Roles:** `#project-dialog` strictly for selecting/customizing existing catalog products (fixing it to include Instagram items 1..15); `/idea-studio/` strictly for net-new ideas + adding `business` category. | **Merge Into One Custom Flow:** Simplify `/` links so `Personalize / Custom` routes directly to one unified configurator. | — |
| **T4** | **`/idea-studio/` Step 3 External ChatGPT Flow** | **Optional Toggle:** Let users jump straight from Step 2 (`Shape`) to Step 4 (`WhatsApp / Instagram`), keeping "Generate visual prompt in ChatGPT" as an optional helper tab instead of a mandatory blocker. | **Keep Mandatory 4-Step Flow:** Retain Step 3 before Step 4 (`Chat`) as a required visual step, tightening copy/draft recovery notices. | — |
| **T5** | **Product Click Destination & Off-Site Links (`Instagram`, `Pinterest`, `/developer/`)** | **Direct On-Site Conversion:** Product click opens WhatsApp enquiry or inline zoom/detail (`Instagram post` becomes secondary); remove `Pinterest` detours; remove public `Developer` footer link (keep `/developer/` bookmark-only). | **Social-Proof First:** Keep product photos opening Instagram posts (`Ask on WhatsApp` button stays underneath), remove `Pinterest`, unlink `Developer` from footer. | — |
| **T6** | **Hosting & Data Pipeline Direction** | **GitHub Pages + Zero-Dep Single JSON (`gallery/catalog.json`):** Match active `.github/workflows/studio-card.yml`, replace HTML regex scraping across 5 scripts, CSS-crop showcase squares (retiring Python/`cwebp` `build-slates.mjs`). | **Cloudflare Pages Migration + Single JSON:** Update canonical/OG/CI/review targets for Cloudflare Pages and add `sharp` / portable build tooling in Node. | — |
