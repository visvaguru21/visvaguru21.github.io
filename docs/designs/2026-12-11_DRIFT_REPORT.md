# 2026-12-11 — Design, Workflow & Codebase Drift Report

**Audit Method:** Bottom-up read-only verification across `/`, `/idea-studio/`, `/developer/`, `/studio-tools/`, `/tools/`, `.github/workflows/`, and all existing `docs/*.md` files.

---

## `docs/BUSINESS_SOURCE_OF_TRUTH.md`
- **Homepage IA & Entry Drift (`L33-70` vs `index.html`):** Doc specifies Hero (`#connect` with `Browse WhatsApp catalogue ↗` + `Explore our creations ↓`) → `.contact-grid` → `.save-strip` → `.discovery-actions` → `#work` → `#invite` → `<footer>`, plus a `.dock` led by `Connect`. Live `index.html` inserts `#offers` and `#showcase-3d` between Hero and `#work`, pushes `.contact-grid` / `.save-strip` / `.discovery-actions` down into Ch. 4 (`#connect-channels`), removes WhatsApp Catalogue from the Hero, and swaps `.dock` `Connect` for `Showcase (#showcase-3d)`—leaving zero direct header/hero/dock jump to contact channels.
- **Header Micro-Copy Drift (`L36` vs `index.html:64`):** Doc states `"Your digital studio card"`; live code reads `"Personalized Gifts & 3D Printing · Tamil Nadu"`.
- **Idea Studio Missing Category vs Doc (`L14, 72, 79` vs `idea-studio/lib/templates.mjs:19-85`):** Doc treats Business Branding / 3D brand logos as one of 4 core studio lines (present in `#project-dialog` as `business`), whereas `idea-studio` `TEMPLATES` only defines `miniature`, `vase`, `gift`, `accessory`, and `custom`—zero `business` template or sample prompt exists.
- **Idea Studio Mark & Palette Baseline (`L76, 113-115` vs `idea-studio/`):** Doc cites light palette `#f5f3ee` / `Manrope` and `idea-studio/mark.svg` (`#000`); live `idea-studio/` runs dark Obsidian `#090b09` / `Syne` and `mark-light.svg` (`mark.svg` is now unreferenced at runtime).
- **Analytics Regex Mismatch (`L100` vs `studio-tools/package.mjs:14-21`):** Doc assumes GoatCounter hooks apply identically across routes; `package.mjs` runs `class="contact-tile (wa|ig|mail|phone)"` substitution against `_site/idea-studio/index.html`, where zero `.contact-tile` elements exist—so `/idea-studio/` records zero WhatsApp/Instagram handoff click events.

## `docs/MARS_REARCHITECTURE_PLAN.md` (v3)
- **Deployment Target Contradiction (`L4` vs `.github/workflows/studio-card.yml:29-45`):** Doc claims `_site/` targets Cloudflare Pages; CI workflow exclusively deploys `_site` to GitHub Pages (`actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).
- **Superseded Showcase Architecture (`L32-50` vs `index.html:172-191`, `assets/js/spatial-engine.mjs`):** Doc specifies a sticky `220svh` 3-panel showcase (`.showcase-sticky`, `.showcase-hud`, `#showcase-progress`, `.showcase-stop`, `showcase-vase-ad-hero`/`macro`, `.showcase-proof-grid`) plus `idea-studio/` handoff; none of those DOM selectors or JS scroll handlers exist in live code.
- **Non-Existent Test & Optimizer Spec (`L76-80` vs `tools/optimize-assets.mjs:18-24`, `studio-tools/spatial-regression.test.mjs:37-54`):** Doc states `showcase-vase-ad-*` plates are registered in `TARGET_SPEC` and tested in `spatial-regression.test.mjs`; both code files omit them completely.

## `docs/MARS_V4_LAYERED_STREAM_PLAN.md` (v4.1)
- **Removed Cutout Pipeline Still Documented (`L9-18, 30, 62-63`):** Doc specifies `assets/cutouts/manifest.json` (`420px` RGBA WebPs via Apple Vision `tools/vision-cutout.swift` and `tools/extract-product-cutouts.mjs`); all three have been deleted and replaced by `tools/build-slates.mjs` (`assets/slates/manifest.json`, `480×480` WebPs).
- **3-Lane Cutout Streams vs Live 2-Lane Square Slates (`L34-49` vs `index.html:185-190`, `tools/render-streams-html.mjs:22-75`):** Doc describes 3 lanes (`~15`, `~16`, `~15`), `.layered-piece`, `.layered-piece-link`, `data-tone`, and `data-mode="cutout|framed"`; live code uses 2 lanes (`23 + 23`), `.slate-card`, and `.slate-link`.
- **Deploy Target Conflict (`L4`):** Again cites Cloudflare Pages instead of live `.github/workflows/studio-card.yml` GitHub Pages deploy.

## `docs/QA_FEASIBILITY_AND_UX_AUDIT.md`
- **Stale Test Counts & Deleted Sections (`L13-16, 27, 42, 50, 64`):** Reports `7/7` tests (now `10/10`), `#craft` / `.craft-stage` / `.craft-frame` (removed), 5-item `.dock` with `Craft` (now 4 items), and pre-remediation bugs (`135svh` hero clip, continuous idle `rAF`, `opacity: 0.02` LCP gate, `.contact-tile` `backdrop-filter`) that are no longer in code.

## Cross-Cutting Codebase Drift, Coupling & Dead Artifacts (Not Covered in Docs)
- **Critical Sync ↔ Showcase Breakage (`studio-tools/sync.mjs` vs `tools/build-slates.mjs`, `tools/render-streams-html.mjs`, `studio-tools/spatial-regression.test.mjs`):**
  1. Importing post #47 via `sync.mjs --apply` updates `#product-track`, `<!-- instagram:archive -->`, and `#carousel-counter`, while **leaving `assets/slates/` and `<!-- showcase:streams -->` frozen at 46**.
  2. Because `sync.mjs` prepends new posts at slide index `0`, **all existing `.slate-link[data-target-slide="0..45"]` shift off-by-one** (clicking slate `01` opens new post #47).
  3. Even re-running `tools/render-streams-html.mjs` on 47 items (`24 + 23`) **breaks 4 assertions in `studio-tools/spatial-regression.test.mjs` (`L18, 58-59, 111, 127-128`)** that hardcode `46` and `23`.
  4. `tools/build-slates.mjs` hardcodes local machine paths (`/Users/visva/blender-core/.venv/bin/python`, `/tmp/slates-*`, system `cwebp`) and cannot run in CI (`.github/workflows/studio-card.yml`).
- **Orphaned Binaries & Files on Disk:**
  - `design-assets/masters/` holds `~160.4 MB` of dead masters (`4` `craft-l0..l3.png` `~20.6 MB`, `2` `showcase-vase-ad-*.png` `~139.8 MB`) omitted from `tools/optimize-assets.mjs`; `tools/generate-parallax-assets.py` still exposes `--stage showcase` for unused masters.
  - `eleven-layers-black.svg` (root) and `idea-studio/mark.svg` have zero runtime callers yet are packaged into `_site/`.
  - `tools/__pycache__/` is omitted from `.gitignore`.
  - Orphan selectors/tokens: `styles/spatial.css:402-405` (`.button.catalogue-button`), `assets/js/spatial-engine.mjs:15` (`.discovery-card`) & `:36` (`layers-ready`), `idea-studio/studio.css:4,9` (`--bg-card`, `--accent-moss`), `developer/dashboard.css:16` (`.buttons a`).
- **Public Exposure & Workflow Misalignments:**
  - `index.html:317` publicly exposes `/developer/` (internal Codex prompts, CI links, `#skipsite`, analytics setup) in the customer footer.
  - `chooseProducts` (`index.html:387`) excludes all 15 `[data-imported]` Instagram items, while `#project-dialog` omits the 2,000-char WhatsApp URL limit safety guard implemented in `/idea-studio/`.
  - `/idea-studio/` Step 3 depends on leaving to external `chatgpt.com` and returning with a manual image download while storing draft state only in volatile `sessionStorage`; Step 4 WhatsApp handoff (`MAX_CHAT_LINK_LENGTH = 2000`) overflows around ~200 Tamil characters (`encodeURIComponent`), silently forcing clipboard fallback; `Eleven_Layers_My_Idea.txt` dumps raw JSON of empty template fields; and Step 1 native `required` validation fights JS `#error-message` on empty vs whitespace inputs.
  - `.dock` (`styles/spatial.css:1715-1716`) hides at `scrollY <= 120` via `opacity: 0; pointer-events: none` without `visibility: hidden`/`inert`, leaving hidden links focusable via keyboard Tab; `.dock` also locks onto `Creations` (`#work`) when scrolled into Ch. 4 (`#connect-channels`/`#invite`). `#stream-toggle` stays enabled under `prefers-reduced-motion: reduce` when stream keyframes are disabled.
