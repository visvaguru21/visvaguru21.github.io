> **SUPERSEDED — HISTORICAL ONLY:** Replaced by docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md.

# Eleven Layers Studio — Blueprint v4.1 (EGM-Audited 46-Product Layered Streams + Ordering Story)

**Status:** Execution Ready (Zero EGM Blockers)  
**Target Repo:** `/Users/visva/visvaguru21.github.io` (keep strictly local; `_site/` targets Cloudflare Pages)

---

## 1. Locked Buyer Narrative & Section Order (Solving All Comprehension & Design Blockers)

1. **Chapter 1 — Atmospheric Dimensional Hero (`#connect`):**
   - Clean Obsidian Z-Sandwich Hero (`hero-l0..l3`, `.hero-backlight`, desktop `.hero-watermark`).
   - Clear focus (no 4-CTA overload): `Ideas, made tangible.` — `"Custom 3D-printed gifts, event return gifts, brand signage, and home decor — printed layer by layer in Tamil Nadu."`
   - **2 Hero CTAs:** Primary button `Help me choose a gift or logo` (`[data-choose]`) + Ghost link `See what we make ↓` (`#offers`) + 1 subtle subline link `Try Idea Studio (EN / தமிழ்) →` (`idea-studio/`).

2. **Chapter 2A — Calm Static Ordering & 3D Printing Band (`#offers` — Above Moving Streams!):**
   - Matches `mars-03-join-tickers.png`'s calm static editorial header above opposing tickers so visitors NEVER try to read ordering text over spinning objects:
   - **Eyebrow:** `THREE WAYS TO ORDER · MADE LAYER BY LAYER IN TAMIL NADU`
   - **Display Heading (`h2#offers-title`):** `Pick what’s ready, personalize it, or start from an idea.`
   - **1-Line Plain-English Lead:** `We 3D-print gifts, event return gifts, shop & clinic signage, and home decor to order — confirming size, colour, price, and timing with you on WhatsApp before we print.`
   - **3 Ordering Path Cards (`.offers-grid`, 1 crisp CTA per card, zero `"silk"` / `"gloss"` / `"lithophane"` / `"46"` jargon):**
     1. **`01 · Pick what’s ready`** — *Sculptural vases, festive tealights, idols, clicking fidget keychains, fridge magnets & desk organizers — printed fresh to order in your colour choice.* Action: `<a class="button" href="#work">Browse studio gallery ↓</a>`
     2. **`02 · Personalize a design`** — *Add a name, wedding date, backlit photo lamp, or clinic & bakery logo to a proven studio piece.* Action: `<button class="button button-ghost" type="button" data-choose>Help me choose</button>`
     3. **`03 · Start from an idea`** — *Share a couple photo, Pinterest pin, or rough sketch in English or தமிழ் — we check what’s printable and confirm price & delivery timing in chat.* Action: `<a class="button button-ghost" href="idea-studio/">Open Idea Studio →</a>`
   - **Merged 3-Pill Honest 3D Printing Craft Strip (`.offers-pills`, replacing redundant second 3-card block):**
     - `Printed layer by layer` — Made to match your name, size & colours instead of sitting in warehouse stock.
     - `One keepsake or event sets` — Order a single gift or matching event sets within your budget and date.
     - `Confirm in chat before print` — Review real studio photos below and confirm material, price & timing on WhatsApp first.

3. **Chapter 2B — Full-Bleed Multi-Plane Horizontal Fast-Scroll Showcase (`#showcase-3d` — All Studio Products as Floating Layered Pieces!):**
   - Positioned cleanly right below `#offers` on Obsidian `#090B09`, showcasing visual breadth across all isolated pieces from `assets/cutouts/manifest.json` (`420px` RGBA WebPs, `0` hardcoded `"46"` count in copy):
   - **Compact Control HUD (`.showcase-toolbar` above streams):**
     - Label: `Interactive Print Stream · Tap any piece to view it in the studio gallery`
     - Controls: `<button type="button" id="stream-toggle" class="carousel-autoplay" aria-pressed="false">Pause fast scroll</button>` + `<a class="text-link" href="https://wa.me/c/916369211299" target="_blank" rel="noopener noreferrer">Browse WhatsApp catalogue ↗</a>`
   - **3 Opposing Z-Depth Lanes (`.layered-streams[data-stream-paused="false"]`):**
     Each lane uses **3 identical groups (`A + A + A`)** (`aria-hidden="true"` + `tabindex="-1"` on Copy 2 & Copy 3 links + `alt=""` on Copy 2 & 3 images — NEVER `inert`, so moving pieces remain clickable for pointer users while Tab skips duplicate clones!). `.stream-group` owns `gap` AND `padding-inline-end: var(--stream-gap)` with `gap: 0` on `.stream-track` (`3W` exact width):
     - **Lane 1 (`data-stream-dir="-1"`, `data-stream-depth="0.55"`, `--stream-duration: 42s`, `--piece-h: clamp(112px, 14vw, 176px)`):** Gifts, Keychains & Play (~15 items).
     - **Lane 2 (`data-stream-dir="1"`, `data-stream-depth="1.0"`, `--stream-duration: 34s`, `--piece-h: clamp(144px, 19vw, 232px)`):** Sculptural Vases, Miniatures, Logos & Lamps (~16 items).
     - **Lane 3 (`data-stream-dir="-1"`, `data-stream-depth="1.25"`, `--stream-duration: 30s`, `--piece-h: clamp(134px, 17vw, 210px)`):** Magnets, Stands, Trays & Festive Crafts (~15 items).
     *(Zero per-item `will-change` and zero per-item `filter: drop-shadow`; only `.stream-parallax` and `.stream-track` carry `will-change: transform`. Zero `loading="lazy"` inside `#showcase-3d`; use `decoding="async" fetchpriority="low"`.)*
   - **Pedestal Halo & Tone Compensation (Zero-Blur Radial Backlight):**
     - `.layered-piece` carries `data-tone="dark|mid|light"` and `data-mode="cutout|framed"`.
     - `.layered-piece::before` paints radial celadon/limestone backlight (`0.24` on `[data-tone="dark"]`, `0.14` default); `.layered-piece::after` paints subtle floor shadow.
     - `[data-mode="framed"] img` uses soft elliptical mask (`mask-image: radial-gradient(ellipse 92% 90% at 50% 50%, #000 72%, transparent 100%)`) so studio frames melt smoothly into `#090B09`.
   - **Single Unambiguous Tap Action on `.layered-piece-link`:**
     - Links cleanly with `href="#work" data-target-slide="N"` (`0`-based index matching `#product-track .product-slide`, NEVER altering `<article class="product-slide" aria-label="...">` static HTML attributes required by `sync.mjs`!) — clicking any floating piece smoothly scrolls to `#work`, pans `#product-track` smoothly to that exact slide, updates `01 / NN` counter, and briefly highlights the card so the buyer sees full scale, `"Ask on WhatsApp ↗"`, and `"Instagram post ↗"`!
   - **Touch, Hover & Reduced Motion Ergonomics:**
     - `@media (hover: hover) and (pointer: fine)`: hover pauses that `.stream-lane` and reveals floating single-line title pill.
     - `@media (hover: none), (pointer: coarse)`: never triggers sticky `:hover` pause; shows crisp `11px` title caption cleanly below each piece; Pause/Play button (`#stream-toggle`) controls `[data-stream-paused="true"]`.
     - `@media (prefers-reduced-motion: reduce)`: hides `.stream-group[aria-hidden="true"]`, freezes `.stream-track` (`animation: none`), clears `.stream-parallax`, and makes `.stream-lane` a clean horizontal `scroll-snap-type: x mandatory` row!

4. **Chapter 3 — Real Photo Studio Catalog & Archive (`#work` inside Warm Limestone `.surface-limestone`):**
   - Eyebrow: `REAL STUDIO PHOTOS · FULL CATALOG`
   - Intro: `Inspect finished prints in real spaces, note the piece number, and message us on WhatsApp to confirm size, colour, and price.`
   - Preserves **100%** of `studio-tools/` contracts (`<!-- instagram:slides -->`, `<!-- instagram:archive -->`, `<h3>Latest from Instagram</h3>`, `id="carousel-counter" aria-live="off">01 / NN`, `.product-slide:not([data-imported])`, `Lakshmi kumkum holder` Slide 16, `src` first on `<img>`, Instagram `<a>` first inside `.product-slide`).

5. **Chapter 4 — Direct Studio Lines (`#connect-channels`), `#invite`, `<footer>` & 4-item `.dock`:**
   - Preserves exact Obsidian connect channels (`contact-tile wa|ig|mail|phone`), `.save-strip`, `#invite`, `<footer>`, and dynamic 4-item `.dock` (`Showcase` -> `#showcase-3d`, `Creations` -> `#work`, divider, `Save`, `Share`).

---

## 2. Math & Idle rAF Invariants (`assets/js/spatial-engine.mjs`)
- Gate `.stream-parallax` updates behind an `IntersectionObserver` (`showcaseVisible`, `rootMargin: '200px 0px'`).
- Inside `measure()`: record each lane's `period = groupEl.getBoundingClientRect().width`.
- Inside `applyTransforms(now)`: track `scrollDelta = clamp(currentScrollY - prevScrollY, -80, 80)`, accumulate `streamSurge = clamp(streamSurge + scrollDelta * 0.45, -180, 180)`, decay `streamSurge *= Math.exp(-9 * dt)` (`if (Math.abs(streamSurge) < 0.1) streamSurge = 0;`). For each lane when `showcaseVisible && !paused`:
  ```js
  const wrapNeg = (v, w) => (w > 0 ? (((v % w) + w) % w) - w : 0);
  const raw = dir * ((currentScrollY - metrics.showcaseTop) * depth * 0.22 + streamSurge * depth);
  parallaxEl.style.transform = `translate3d(${wrapNeg(raw, lane.period).toFixed(2)}px, 0, 0)`;
  ```
- Include `Math.abs(streamSurge) < 0.1` in `shouldSleep` so settled **idle `rAF === 0`**!
