> **SUPERSEDED — HISTORICAL ONLY:** Replaced by docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md.

# Post-Development Feasibility, 3D Motion & Spatial UX Audit

**Target Build:** `/Users/visva/visvaguru21.github.io/_site` (audited live via Playwright at `http://127.0.0.1:4173/`, then stress-tested by EGM Goldfish `egm-design` & `egm-implementation-readiness` reviewers)  
**Reference Anchor:** `docs/BUSINESS_SOURCE_OF_TRUTH.md`  
**Viewports Tested:** Ultra-Wide `2560×1440` · Desktop `1440×900` · Tablet `768×1024` · Mobile `390×844`

---

## 1. Executive Scorecard (Pre-Remediation Baseline)

| Audit Pillar | Score | Empirical Verdict |
|---|---|---|
| **Production Feasibility & Viability** | **84 / 100** | Zero raw 8K PNGs shipped (`77.2 KB` mobile hero, `211.1 KB` desktop `1440×900`, `601.3 KB` `2560×1440`), `192ms` FCP, and 100% `BUSINESS_SOURCE_OF_TRUTH.md` CTA parity (`7/7` CI tests passing). **Docked for:** unlabeled icon-only dock controls `<= 420px` (WCAG 4.1.2 blocker), `L2` LCP gated on `L3` decode (`opacity: 0.02`), and sub-44px tap targets (`.dock`, `.close`, `.carousel-autoplay`, `.text-link`). |
| **3D Motion Necessity & Restraint** | **69 / 100** | Hero concept & Ch 4 exploded strata elevate craft storytelling, **but** excessive Hero Y-travel (`-22svh`/`-34svh`) detaches the vase off its plinth and exposes flat cutout ribbon edges at `100%` scroll, `#craft` inverts rest-state depth scale under `overflow: clip` flattening, and an infinite idle `rAF` loop wastes battery when stationary. |
| **Frame-Rate Smoothness (60–120fps)** | **75 / 100** | Desktop `1440×900` locked `16.62ms` avg (`16.80ms` max, `0` Long Tasks). Mobile `390×844` recorded `21.34ms` avg and a **`233.3ms` spike** during initial carousel decode + infinite `rAF` + 4× `backdrop-filter: blur(18px)`. Additionally, `driftCarousel()` triggers forced `getBoundingClientRect()`/`getComputedStyle()` layout reads and `width` transitions every frame while `.has-autoplay` disables CSS `scroll-snap`. |
| **Layout & Responsive Geometry** | **72 / 100** | Zero horizontal overflow (`scrollWidth === innerWidth`) across all 4 viewports (`2560`, `1440`, `768`, `390`) and `24/24` `elementFromPoint()` hit-tests pass. **Visual flaws:** `.parallax-viewport` starts at `y = 96px` (slicing `L3` flat under `.header`), `perspective-origin: 62%` pulls `L3` `31.5px` short on `2560×1440`, Tablet `768×1024` collides `.hero-copy` with the vase, and `heroHeight <= vpHeight` on stacked viewports exposes a `1px` scroll-snap jump. |

---

## 2. Live Telemetry Summary

| Viewport | `scrollWidth` / Overflow | Hero Payload (`srcset` tier) | Frame Telemetry / Accessibility | Key Defects Found |
|---|---|---|---|---|
| **`2560×1440`** | `2560` / `false` | `601.3 KB` (`3840w`) | `FCP: 192ms`, `domComplete: 95ms` | Top ribbon sliced flat at `y = 96px`; `L3` `right: 2528.5px` (`31.5px` short of right edge) |
| **`1440×900`** | `1440` / `false` | `211.1 KB` (`1920w`) | `75` frames, `16.62ms` avg, `16.80ms` max, `0` >33ms, `24/24` hit-tests pass | At `100%` scroll (`315px`), `L2` floats off plinth & `L3` bottom cutout edge exposes mid-air (`y = 522.7px`); carousel autoplay reads layout every frame |
| **`768×1024`** | `768` / `false` | `1920w` / `1024w` | Sticky desktop mode (`768 > 760` breakpoint) | `.hero-copy` & `.catalogue-button` overlap left flank of 3D vase; `L2` clipped at `y = 96px` & `1024px` |
| **`390×844`** | `390` / `false` | **`77.2 KB`** (`1024w`) | `21.34ms` avg, **`233.3ms` max**, `1` >33ms | Dock icons lack `aria-label` when labels hide `<= 420px`; `.dock` `35px` tall (<44px); mobile `#craft` `spread-y` (`±110px`) clips `350×350` stage |

---

## 3. 3D Parallax & Motion Necessity Ledger ("Kill Your Darlings")

| Section / Interaction | Current Mechanism | Verdict | Rationale |
|---|---|---|---|
| **Idle infinite `rAF` loop** (`spatial-engine.mjs`) | Runs `requestAnimationFrame` continuously at 60–120fps even when stationary | **[REMOVE]** | Drains mobile/laptop battery. Replace with **wake/sleep `rAF`** woken on `scroll`, `wheel`, `touchmove`, `keydown`, `pointermove`, `ResizeObserver`, and `lenis.scrollTo()`, sleeping once Lenis settles (`!lenis.isScrolling && Math.abs(lenis.velocity) < 0.01`) and cursor lerp settles (`< 0.005` normalized). |
| **Ch 1 `opacity: 0.02` LCP Gate** (`spatial-engine.mjs` / `spatial.css`) | Holds `L1`–`L3` at `opacity: 0.02` until `Promise.all(decodeTasks)` (`1.1s` cap) | **[REMOVE]** | Gates Hero focal subject (`L2`) LCP behind secondary `L3`/`L1` decode. Render `L0` and `L2` at `opacity: 1` immediately; let `L1`/`L3` appear smoothly without holding `L2` hostage. |
| **Ch 1 Hero Sticky 4-Plane Parallax** (`#connect`, `135svh`) | 4 Z-planes scrubbed `-8/-15/-22/-34svh` across `315px` | **[DAMPEN / REFINE]** | Tighten stage to `124svh`, set `perspective-origin: 50% 50%`, apply **uniform `inset: -4%`** (matching across `L0`–`L3` so plinth/vase registration stays pixel-locked without CSS `mask-image` overhead), cap scroll travel to `L0: -1.5svh`, `L1: -3.5svh`, `L2: -5.5svh`, `L3: -8svh`, and **zero `u` whenever `metrics.heroHeight <= metrics.vpHeight`**. |
| **Ch 1 Cursor Micro-Parallax** (`--mx`, `--my`) | Damped mouse lerp (`±2.8deg` rotate + `8..42px` shift) | **[DAMPEN]** | Halve mouse shift (`4, 8, 12, 16px`) and cap tilt (`rx <= ±1.2deg`, `ry <= ±1.4deg`) so wide `2560px` edges stay safely inside `-4%` overscan. |
| **Ch 2 Contact Tile `backdrop-filter: blur(18px)`** | 4 simultaneous frosted blur surfaces over solid `#090B09` | **[REMOVE]** | Blurring solid `#090B09` wastes mobile GPU fill-rate. Replace with `linear-gradient(165deg, rgba(23,29,23,0.94), rgba(14,18,14,0.96))`. Keep `backdrop-filter` ONLY on `.dock` and `dialog::backdrop`. |
| **Ch 2 Contact Tile Tilt & Magnetic CTAs** | `±8deg` tile tilt + `0.16x` magnetic pull (`pointer: fine` only) | **[KEEP]** | High tactile delight on desktop with zero scroll cost. |
| **Ch 3 Carousel Per-Frame Layout Reads & `width` Bar** | `driftCarousel()` triggers `getBoundingClientRect()` / `getComputedStyle()` + `width` transition every frame; `.has-autoplay` disables `scroll-snap` globally | **[REMOVE -> REFINE]** | Cache `stepPx` and `maxScroll` via `ResizeObserver`; apply `.has-autoplay` ONLY while actively drifting (`autoFrame !== null`); switch `.progress-fill` from `width` to `width: 100%; transform: scaleX(...)` (`transition: transform 0.15s`). |
| **Ch 4 Exploded 4-Strata Craft Anatomy** (`#craft`) | `overflow: clip` + `preserve-3d` flattens Z while static `scale` inverts rest scale; `±110px` spread clips mobile `350×350` | **[REFINE / DAMPEN MOBILE]** | Move `overflow: clip` to `.craft-frame` wrapper; drive `.craft-layer` with pure `translate3d(dx, dy, 0) scale3d(s, s, 1)` (`s = 1 - (z * spread) / 1400`) so rest state is exact `1.0` and explosion scales naturally; scale `dx` & `dy` by `0.48` when `window.innerWidth < 600`. |
| **Lenis Inertial Smooth Scroll** (`lenis.mjs`) | Active on desktop `pointer: fine`, off on touch & reduced motion | **[KEEP]** | Smooth desktop wheel feel; zero interference on mobile or reduced motion. |

---

## 4. Prioritized Bug & Polish Backlog (Actionable Spec)

### `[P0 Critical Blocker]`
1. **Unlabeled Mobile Dock Icons (`index.html`, `styles/spatial.css`):** At `<= 420px`, `.dock a span, .dock button span { display: none; }` leaves all 5 dock items with empty accessible names (WCAG 4.1.2 failure). **Fix:** Add explicit `aria-label` (`Connect`, `Creations`, `Craft`, `Save contact`, `Share this card`) on all 5 `.dock` elements in `index.html`.
2. **Top Seam Clipping at `y = 96px` & Header Safe Clearance (`index.html`, `styles/spatial.css`):** Removing `.hero-portal` `padding-top: 96px` and making `.header-shell` `position: absolute; inset: 0 0 auto; z-index: 30; pointer-events: none;` (with `.header { pointer-events: auto; border-bottom-color: rgba(244,241,234,0.08); }`) starts `.parallax-viewport` cleanly at `y = 0` (`min-height: min(640px, 100svh)` to avoid short-viewport clipping!). Add `padding-top: 96px` on `.hero-foreground` (desktop `> 960px`) and `padding: 108px 0 44px` on `.parallax-viewport` (`<= 960px`) so `.header` never collides with `.eyebrow`/`h1`.
3. **Cutout Edge Exposure & Registration Drift (`styles/spatial.css`, `assets/js/spatial-engine.mjs`):** Set `perspective-origin: 50% 50%`, apply **uniform `inset: -4%`** on ALL `.hero-layer` elements (`L0`–`L3`, keeping vase/plinth registration identical), tighten hero height to `124svh`, cap travel to `-1.5 / -3.5 / -5.5 / -8svh`, cap mouse shift to `4 / 8 / 12 / 16px` (`rx <= ±1.2deg`, `ry <= ±1.4deg`), extend `.hero-scrim` bottom stop to `transparent 72%, var(--bg-void) 98%`, and remove the `opacity: 0.02` LCP gate on `L0`/`L2`.

### `[P1 UX / Motion / Layout Flaw]`
4. **Tablet `768×1024` Hero Collision & 1px Scroll-Snap Bug (`styles/spatial.css`, `assets/js/spatial-engine.mjs`):** Move **only** hero/header stacking rules (`.header-right > .micro`, `.scroll-cue`, `.hero-portal`, `.parallax-viewport`, `.hero-layer img { object-position: 68% 22%; }`, portrait `.hero-scrim`) to `@media (max-width: 960px)`, leaving `.discovery-actions`, `.archive-grid`, `.craft-points`, `.product-slide { flex-basis: 74%; }`, and `.dock` at `@media (max-width: 760px)`. In `spatial-engine.mjs`, disable hero scroll `u` (`u = 0`) whenever `metrics.heroHeight <= metrics.vpHeight`.
5. **Wake/Sleep `rAF`, Basalt Tiles & Carousel Autoplay Optimization (`assets/js/spatial-engine.mjs`, `assets/js/card-app.mjs`, `styles/spatial.css`):**
   - Implement wake/sleep `rAF` with full Lenis & pointer wake/settle checks (`applyTransforms()` runs once on `syncMotionMode()`/`measure()`).
   - Remove `backdrop-filter` from `.contact-tile::before`, using `linear-gradient(165deg, rgba(23, 29, 23, 0.94), rgba(14, 18, 14, 0.96))`.
   - Cache `stepPx` and `maxScroll` via `ResizeObserver` in `card-app.mjs`; toggle `.has-autoplay` only while `autoFrame !== null`. *(Keep `src="..."` first on all `#product-track` `<img>` tags to preserve `whatsapp-preview.mjs`.)*
6. **Sub-44px Interactive Touch Targets (`styles/spatial.css`):** Enforce `min-height: 44px; min-width: 44px; justify-content: center;` on `.dock a, .dock button` (`<= 760px`), tighten `421px–480px` `.dock` spacing (`padding: 10px 10px; gap: 5px;`), and set `min-height: 44px` on `.carousel-autoplay`, modal `.close` (`44×44px`), and `.text-link` (`display: inline-flex; align-items: center; min-height: 44px;`).

### `[P2 Top-1% Micro-Polish]`
7. **GPU-Composited `#carousel-progress` (`styles/spatial.css`, `assets/js/card-app.mjs`):** Set `.progress-fill { width: 100%; transform-origin: left; transform: scaleX(0.1); transition: transform 0.15s; }` and update `style.transform = \`scaleX(\${ratio})\`` in `card-app.mjs`.
8. **#craft Depth Scaling & Mobile Bounds (`index.html`, `styles/spatial.css`, `assets/js/spatial-engine.mjs`):** Wrap `.craft-stage` inside `.craft-frame { overflow: clip; border-radius: 26px; }`, remove `overflow: clip` + `preserve-3d` conflict, drive `.craft-layer` via `translate3d(dx, dy, 0) scale3d(s, s, 1)` (`s = 1 - (z * spread) / 1400`), and multiply `dx`/`dy` by `0.48` when `window.innerWidth < 600`.

---

> **Pause for Approval:** Please review this Goldfish-verified Audit Report and confirm the `[KEEP] / [DAMPEN] / [REMOVE]` decisions and `[P0]`–`[P2]` remediation plan above so I can execute Step 2 (code fixes, multi-viewport re-verification, and final Before & After Walkthrough).
