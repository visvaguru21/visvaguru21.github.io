# Eleven Layers Studio — Stage 4 Cold Comprehension Teach-Back & Adversarial Audit Log

**Audited Plan (v1):** `docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md`  
**Stage 4A Verdict (v1):** `NEEDS_REVISION`  
**Stage 4B/4C Verdict (v1):** `BLOCKED` (Resolved into v2 via `/egm:egm-resolve` below)

---

## 1. Stage 4A Cold Comprehension Teach-Back Summary (Stateless Goldfish)

1. **What Eleven Layers Studio Does:** Custom 3D-printing studio in Tamil Nadu, India operating `/` (digital visiting card + studio catalog) and `/idea-studio/` (custom brief builder). Offers three order modes: pick a ready studio piece printed on demand, personalize an existing design (name, date, photo, or logo), or commission a custom concept from scratch via English or தமிழ் text. No fixed prices or cart exist because size, colour, printability, material fit, pricing, and delivery time are confirmed directly in WhatsApp/Instagram chat before printing.
2. **Persona Journeys Taught Back from Plan v1:**
   - QR / Referral Card Recipient -> `Save contact` (Header/Dock) or `Ask on WhatsApp ↗` (Hero) or `Connect` in `.dock` -> `#connect`.
   - Gifting / Return-Gift Buyer -> `Browse creations ↓` (`#work`) -> category filter chip -> `Ask on WhatsApp ↗` on any card.
   - Custom Idea / Business Signage Buyer -> `/idea-studio/` -> `01 Describe` (`miniature`/`vase`/`gift`/`business`/`accessory`/`custom`) -> `02 Shape` -> `03 Review & Send` to WhatsApp/Instagram (with optional ChatGPT AI prompt helper).

---

## 2. All Blockers & Majors Flagged Across Stage 4A & 4B (v1)

### Fixed System & Security Blockers (`egm-implementation-readiness`)
- **B1 — Execution Workspace & HTML Write Collision:** v1 cited `workspace: "share"` inside `/Users/visva/visvaguru21.github.io` (actual coordinator root is `/Users/visva/blender-core`) and gave both WP-1 and WP-2 concurrent writes to `index.html`. Resolved by specifying explicit git worktrees/sequential steps anchored in `/Users/visva/visvaguru21.github.io` cleanly split into Wave 1A (`catalog.json` + tools), Wave 1B (`index.html` / CSS / JS), and Wave 1C (render + cleanup).
- **B2 — Cloudflare Pages `_headers` CSP vs Inline Module Script:** `_headers` strict CSP would block `index.html:383` inline `<script type="module">` and external Google Fonts / GoatCounter scripts unless updated. Resolved by extracting inline bootstrap into `<script type="module" src="assets/js/card-app.mjs"></script>` and spelling out explicit per-domain CSP (`gc.zgo.at`, `*.goatcounter.com`, `fonts.googleapis.com`, `fonts.gstatic.com`).
- **B3 — `gallery/catalog.json` Schema Omissions:** Added missing `published` ISO timestamp, standardized `code` as uniform Instagram shortcode across all 46 items (updating `whatsapp-preview.mjs` + `review.mjs` + append-only `sync.mjs`), eliminated broken positional index coupling (`chooseGroups`), and fixed counter `aria-live="polite"`.
- **B4 — `package.mjs` Crash Risks:** Removed missing `eleven-layers-black.svg` from `package.mjs` copy array, removed `developer/` + `config.json` completely from public Cloudflare `_site/` builds, and specified exact `data-chat="(whatsapp|instagram)"` GoatCounter injection in `/idea-studio/index.html`.

### Fixed UX, Wayfinding & YAGNI Blockers (`egm-comprehension`, `egm-zoom-out`, `egm-design`)
- **B5 — Tab Stop Math (`~148` vs `<= 75`):** Eliminated duplicate links in `#work` slides (single clean WhatsApp/detail action + making image preview clean, paired with pruning duplicate `#showcase-3d` & `#project-dialog`), reducing `/` keyboard Tab stops cleanly to **`~56` in default category / `<= 68` full page**!
- **B6 — Hero CTA Overload & ID Collision:** Trimmed Hero to **2 primary buttons (`Ask on WhatsApp ↗`, `Browse creations ↓`) + 1 sub-link (`Custom idea? Try Idea Studio →`)**, renamed Hero `id="connect"` -> `id="hero"`, and gave Ch. 4 Direct Studio Lines canonical `id="connect"` + fixed `.dock` (`Connect` `#connect`, `Creations` `#work`, `Idea Studio` `idea-studio/`, `Save` `[data-save]`) ensuring `<= 2`-click access to **every** core destination including `Idea Studio` and `WhatsApp Catalogue` (`<=540px` stacked `11px` labels with `min-height: 48px`).
- **B7 — Duplicated Multi-Step Wizards, Showcase Bandwidth Regression & CSS Waterfall:**
  - Deleted duplicate `#showcase-3d` (`6–10 MB` eager full-res download directly above `#work`) and unified `1:1` crisp square-framed architectural styling directly onto `#work`'s category-filtered cards (`loading="lazy"`).
  - Deleted duplicate `#project-dialog` ("Help me choose") and `[data-choose]` / `[data-project]` clutter, consolidating all custom commissions/gifting configurator traffic cleanly into the streamlined `/idea-studio/`.
  - Collapsed `4` Hero image layers into `1` responsive `hero-concept` `<picture>` (`~1.0 MB` saved in `_site/`).
  - Cut `styles/tokens.css` waterfall (kept 12 `:root` variables inline in `styles/spatial.css` and `idea-studio/studio.css`).
  - Excluded `developer/` completely from public `_site/` Cloudflare Pages builds (zero public leak, zero dead refactoring of `dashboard.mjs`).
- **B8 — `/idea-studio/` Bilingual Honesty, Validation, `localStorage`, & `>= 44px` Touch Fixes:** Updated copy cleanly (*"Write your idea in English or தமிழ் (English interface)"*), added explicit Tamil >2,000-char inline paste fallback without premature `window.open` navigation, mapped step `4 -> 3` cleanly for `localStorage`, switched `.step-actions` DOM/CSS focus order (`WCAG 2.4.3`), kept `.studio-aside` + Pinterest support visible `<= 960px`, fixed every `<44px` touch target across `/` and `/idea-studio/`, raised placeholder contrast `>= 4.5:1`, and documented `Noto Sans Tamil` fallback.
