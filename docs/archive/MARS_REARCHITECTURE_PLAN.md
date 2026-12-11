> **SUPERSEDED — HISTORICAL ONLY:** Replaced by docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md.

# Eleven Layers Studio — Final EGM-Audited Execution Spec (v3)

**Status:** Execution Ready (Zero Blockers)  
**Target Repo:** `/Users/visva/visvaguru21.github.io` (keep strictly local; `_site/` targets Cloudflare Pages)

---

## 1. Exact DOM, Selector, & Data-Attribute Contracts

### A. Header & Hero (`#connect`)
- `.header .micro`: `"Personalized Gifts & 3D Printing · Tamil Nadu"` (keep `.header` `min-height: 96px`).
- Inside `.parallax-stage` (`pointer-events: none`):
  - `.hero-layer.hero-layer--l0` (`z-index: 0`, `data-hero-depth="-400"`, `data-travel="-1.5"`, `data-mouse="4"`)
  - `.hero-backlight` (`z-index: 1`, `aria-hidden="true"`, cursor-tracked radial glow `#D8F0A8` behind L2)
  - `.hero-layer.hero-layer--l1` (`z-index: 1`, `data-hero-depth="-160"`, `data-travel="-3.5"`, `data-mouse="8"`)
  - `.hero-layer.hero-watermark` (`z-index: 2`, `data-hero-depth="-70"`, `data-travel="-2.5"`, `data-mouse="6"`, `aria-hidden="true"`, right-axis aligned `left: clamp(32%, 38vw, 44%); right: 0; top: 96px;` with horizontal gradient mask and `1px rgba(216, 240, 168, 0.14)` text stroke; **`display: none` at `@media (max-width: 960px)`** so `768x1024` & `390x844` stacked layouts stay completely clear)
  - `.hero-layer.hero-layer--l2` (`z-index: 3`, `data-hero-depth="0"`, `data-travel="-5.5"`, `data-mouse="12"`, verified RGBA alpha cutout)
  - `.hero-layer.hero-layer--l3` (`z-index: 4`, `data-hero-depth="130"`, `data-travel="-8"`, `data-mouse="16"`)
- `.hero-scrim` (`z-index: 5`): copy/header contrast vignette only (`rgba(9, 11, 9, 0.68) 0%` at `@media (max-width: 960px)`).
- `.parallax-viewport` (`>960px`): `min-height: 100svh; height: auto; padding-block: clamp(104px, 12vh, 136px) 56px;`. Remove `padding-top: 96px` on `.hero-foreground` (`z-index: 6`) to avoid double padding.
- **Hero Copy (`#hero-title`):**
  - Eyebrow: `Eleven Layers · 3D printing studio`
  - Headline: `Ideas, made tangible.`
  - Subtitle: `Personalized gifts, wedding & event return gifts, 3D shop & clinic logos, and home decor — designed and printed layer by layer in Tamil Nadu.`
  - Two Primary Buttons:
    1. `<button class="button" type="button" data-magnetic data-choose>Help me choose a gift or logo</button>` (on-page modal, no `↗`)
    2. `<a class="button button-ghost" data-magnetic href="https://wa.me/c/916369211299" target="_blank" rel="noopener noreferrer">Browse WhatsApp catalogue ↗</a>`
  - Two `.hero-subline` links:
    1. `<a class="text-link" href="#showcase-3d">See the 3D print showcase ↓</a>`
    2. `<a class="text-link" href="idea-studio/">Try Idea Studio (EN / தமிழ்) →</a>`

### B. Horizontal 3D-Printed Showcase (`#showcase-3d`)
- Outer section: `<section class="showcase-3d" id="showcase-3d" aria-labelledby="showcase-title">`
  - Desktop (`>760px`): `height: 220svh; overflow-x: clip;` (NO `overflow: hidden`), `scroll-margin-top: 0;` and `html { scroll-padding-top: 0; }`, `lenis.scrollTo(..., { offset: 0 })`.
  - Inner sticky container: `<div class="showcase-sticky">` (`position: sticky; top: 0; height: 100svh; padding: 0; overflow: clip; display: flex; flex-direction: column; justify-content: space-between;` — ZERO inline padding on `.showcase-sticky` so `clientWidth` equals full viewport width).
  - Top HUD (`<div class="showcase-hud wrap">`):
    - Eyebrow: `<span class="eyebrow" id="showcase-title">Featured Print · Twisted Flower Vase</span>`
    - Progress bar: `<div class="showcase-progress-track" aria-hidden="true"><div class="showcase-progress-fill" id="showcase-progress"></div></div>` (JS animates `transform: scaleX(p)`).
    - Stop buttons (`3` controls):
      - `<button type="button" class="showcase-stop is-active" data-showcase-stop="0" aria-current="step">01 Silhouette</button>`
      - `<button type="button" class="showcase-stop" data-showcase-stop="1">02 Layer Texture</button>`
      - `<button type="button" class="showcase-stop" data-showcase-stop="2">03 Studio Proof</button>`
    - Skip link: `<a class="text-link showcase-skip" href="#offers">Ways to order ↓</a>`
  - Track: `<div class="showcase-track">` (`position: relative; width: max-content; display: flex; align-items: stretch;` on desktop `>760px`; `padding-inline: clamp(20px, 4.5vw, 60px);`)
    - Contains **3 `.showcase-panel` panels** (must NOT use `.product-slide`):
      1. `data-stop-index="0"`: `<picture>` loading `assets/parallax/showcase-vase-ad-hero-{1024w,1920w,3840w}.{avif,webp}` (`sizes="(max-width: 760px) 88vw, 84vw"`, `loading="lazy"`, `decoding="async"`, `width="1920" height="1080"`). Overlay copy: `01 · Signature Print` / `Twisted Flower Vase` / `Bold spiral folds printed cleanly in one sculptural piece — made to anchor dining tables, shelves, and housewarming gifts.` + disclosure: `Studio lighting preview · Confirm size & available colours on WhatsApp`.
      2. `data-stop-index="1"`: `<picture>` loading `assets/parallax/showcase-vase-ad-macro-{1024w,1920w,3840w}.{avif,webp}` (`sizes="(max-width: 760px) 88vw, 84vw"`, `loading="lazy"`, `decoding="async"`, `width="1920" height="1080"`). Overlay copy: `02 · Craft In Every Millimetre` / `Tactile layer texture.` / `Fine textured ridges give every print a warm, handcrafted matte look you can see and feel.`
      3. `data-stop-index="2"`: Real proof collage inside `.showcase-proof-grid` using authentic unedited photos `assets/studio-24.jpg` (Twisted flower vase), `assets/studio-03.jpg` (Couple miniature), `assets/studio-11.jpg` (Dhee Cakes logo) with clean captions & direct actions: `<a class="button" href="#offers">See 3 ways to order ↓</a>`, `<a class="button button-ghost" href="https://wa.me/916369211299?text=Hi%20Eleven%20Layers%2C%20I%20saw%20the%20Twisted%20Flower%20Vase%20showcase%20and%20would%20like%20to%20know%20sizes%20and%20colours." target="_blank" rel="noopener noreferrer">Ask on WhatsApp ↗</a>`, `<a class="text-link" href="idea-studio/">Customise in Idea Studio →</a>`.
  - Mobile (`@media (max-width: 760px)`): `#showcase-3d { height: auto; }`, `.showcase-sticky { position: relative; height: auto; overflow: visible; }`, `.showcase-hud { position: sticky; top: 0; z-index: 10; }`, `.showcase-track { width: 100%; overflow-x: auto; scroll-snap-type: x mandatory; gap: 16px; transform: none !important; }`, `.showcase-panel { flex: 0 0 88vw; scroll-snap-align: center; }`.
  - Reduced Motion (`@media (prefers-reduced-motion: reduce)`): `#showcase-3d { height: auto !important; }`, `.showcase-sticky { position: relative !important; height: auto !important; overflow: visible !important; }`, `.showcase-track { display: grid !important; width: 100% !important; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; transform: none !important; }`, `.showcase-panel { transform: none !important; }`.

### C. Warm Limestone Editorial Surface (`.surface-limestone` wrapping `#offers` + `#work`)
- `<div class="surface-limestone">` sets high-contrast tokens:
  `--bg-void: #f4f1ea; --bg-basalt: #eae5da; --bg-elevated: #ffffff; --ink-limestone: #0e120e; --ink-muted: #454d42; --ink-dim: #5c6658; --accent-celadon: #2d4221; --accent-moss: #4a6638; --line-hair: rgba(14, 18, 14, 0.14); --line-bright: rgba(45, 66, 33, 0.42);`
- All hardcoded dark-mode `rgba(244, 241, 234, ...)` and `rgba(216, 240, 168, ...)` inside `.work`, `.product-slide`, `.product-enquiry`, `.carousel-tools button`, `.carousel-autoplay`, `.progress-track`, `.work-archive` rules MUST use scoped tokens/surface overrides so contrast stays `>= 4.5:1` (`#ffffff` cards on `#f4f1ea` paper, `#2d4221` accent buttons with `#f4f1ea` ink, `:focus-visible` outline `#2d4221`). Keep `.photo-number` and `.open-photo` badges explicitly dark (`#090b09` fill, `#f4f1ea` / `#d8f0a8` ink).
- `#offers` inside `.surface-limestone` presents the 3 buyer paths (`01 Ready-Made Catalogue` with `#work` jump + WhatsApp Catalogue `↗`; `02 Personalize Existing Pieces` with `[data-choose]` button; `03 Custom From Photo or Idea` with `idea-studio/` link `→`) + 3 grounded factual chips (`Single keepsakes & event return gifts`, `Price, size & timeline confirmed in chat`, `Write or chat in English or தமிழ்`).
- `#work` preserves **100%** of `studio-tools/` contracts verbatim.

### D. Obsidian Direct Studio Lines (`#connect-channels`), `#invite`, `<footer>` & `.dock`
- Return to `#090B09` outside `.surface-limestone`. Preserve exact `class="contact-tile wa"`, `ig`, `mail`, `phone"`, `.save-strip`, `#invite`, and `<footer class="footer">` (`#year`, `developer/`, `[data-share]`).
- `.dock` (4 items total):
  1. `<a href="#showcase-3d" data-section="showcase-3d" aria-label="Showcase">...<span>Showcase</span></a>`
  2. `<a href="#work" data-section="work" aria-label="Creations">...<span>Creations</span></a>`
  3. `<span class="dock-divider" aria-hidden="true"></span>`
  4. `<button type="button" data-save aria-label="Save contact">...<span>Save</span></button>`
  5. `<button type="button" data-share aria-label="Share this card">...<span>Share</span></button>`
- **Visibility & Highlight Contract:**
  - CSS default: `.dock { opacity: 0; pointer-events: none; transform: translate3d(-50%, 16px, 0); background: rgba(12, 15, 12, 0.94); color: #d6dcd0; border: 1px solid rgba(244, 241, 234, 0.2); box-shadow: 0 0 0 1px rgba(14, 18, 14, 0.22), 0 16px 38px rgba(0, 0, 0, 0.42); }`
  - `.dock.is-dock-visible` (and `@media (prefers-reduced-motion: reduce) { .dock { opacity: 1; pointer-events: auto; transform: translate3d(-50%, 0, 0); } }`): shows dock smoothly. JS toggles `.is-dock-visible` when `window.scrollY > 120` (and runs on init).
  - `updateDock()` highlights `Showcase` when `#showcase-3d` top `<= innerHeight * 0.55` and `#work` top `> innerHeight * 0.45`, highlights `Creations` once `#work` top `<= innerHeight * 0.45`, and clears active highlight when `#connect` is at top (`<= 120px`). Hide `.dock a span, .dock button span` at `@media (max-width: 540px)`.

---

## 2. Asset Pipeline & CI Contract

- `tools/generate-parallax-assets.py`: Replace `--stage craft` (`run_craft_layers`) with `--stage showcase` (`choices=["concept", "hero", "showcase", "all"]`) generating sequentially with `assets/studio-24.jpg` reference:
  - `showcase-vase-ad-hero.png` (`8K`, `16:9`, `opaque`): Preserve exact turquoise matte helical-fluted petal vase (`studio-24.jpg` silhouette), placed on dark obsidian basalt sweep (`#090B09`) with dramatic raking studio rim light + subtle `#D8F0A8` reflection, `zero floating text, zero labels, zero watermarks`.
  - `showcase-vase-ad-macro.png` (`8K`, `16:9`, `opaque`): Extreme macro side silhouette along the turquoise twisted petal crease & textured surface of `studio-24.jpg` against deep `#090B09` bokeh background, highlighting real horizontal layer craft, `zero floating text, zero labels, zero watermarks`.
- `tools/optimize-assets.mjs`: Add `'showcase-vase-ad-hero.png'` and `'showcase-vase-ad-macro.png'` (`{ alpha: false, widths: [1024, 1920, 3840] }`) to `TARGET_SPEC`.
- `studio-tools/spatial-regression.test.mjs`: Add explicit assertions verifying `manifest.layers['showcase-vase-ad-hero']`, `manifest.layers['showcase-vase-ad-macro']`, `#showcase-3d`, `#offers`, and all new `.webp`/`.avif` outputs exist on disk and pass all asset checks.
