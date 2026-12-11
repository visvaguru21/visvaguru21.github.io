# Eleven Layers Studio — Live Repository Sitemap & Workflow Map

**Generated:** 2026-12-11 (Bottom-Up Audit Baseline — Zero Application Code Modified)  
**Target Repo:** `/Users/visva/visvaguru21.github.io`  
**Static Output:** `_site/` (`18 MB`, built by `studio-tools/package.mjs`)

---

## 1. Complete Live Route & Asset Tree

```text
/                                  (index.html + styles/spatial.css + assets/js/card-app.mjs, spatial-engine.mjs + vendor/lenis.mjs)
├── #top / #connect                Hero Portal (124svh desktop sticky, stacked <=960px, 4 depth parallax layers + header Save contact)
├── #offers                        Three Ways to Order (static #0d110d band: Browse gallery -> #work, Help me choose modal, Open Idea Studio -> idea-studio/)
├── #showcase-3d                   2 Opposing 1:1 Square Streams (46 x 480x480 WebPs from assets/slates/; 23+23 non-overlapping; A+A+A = 138 imgs)
├── #work                          Warm Limestone Studio Gallery & Archive (.surface-limestone, 46 .product-slide cards + 5-group <details> archive)
├── #connect-channels              Obsidian Direct Studio Lines (.contact-tile wa|ig|mail|phone, .save-strip, .discovery-actions, Pinterest link)
├── #invite + footer               Final CTA (#choose) + Footer (tel, mailto, Share button, public link -> developer/)
├── nav.dock                       Fixed Bottom Capsule (Showcase -> #showcase-3d, Creations -> #work, Save, Share; visible when scrollY > 120)
├── dialog#project-dialog          2-Step "Help me choose" Guided Selector -> WhatsApp prefilled tab
│
├── /idea-studio/                  (idea-studio/index.html + studio.css + studio.mjs + lib/{templates,prompt-builder,chat-handoff}.mjs)
│   ├── Header & Footer            Back link -> ../ (Studio card), #reset-draft, mark-light.svg (mark.svg unused)
│   ├── Step 01 · Describe         Free text (<=4000 code points EN/தமிழ்), 3 sample pills (miniature/vase/accessory), 5 categories
│   ├── Step 02 · Shape            Dynamic primary fields + collapsed <details> extra specs + miniature reference selector
│   ├── Step 03 · Visualise        Generated/editable ChatGPT image prompt + #download-brief (.txt) + Copy & open chatgpt.com
│   └── Step 04 · Chat             Optional Qty/Date/Budget/Notes + WhatsApp (2000-char URL limit fallback) & Instagram handoff
│
├── /developer/                    (developer/index.html + dashboard.css + dashboard.mjs; CSP style-src 'self', noindex)
│   └── Ops Tools (PUBLIC LINK!)   Fetches ../ DOM (#product-track stats), GitHub Actions API runs, config.json analytics check, 16 studio prompts
│
├── /studio-tools/                 (Node 22 CLI & CI tests — omitted from _site/)
│   ├── sync.mjs                   Instagram GraphQL import -> gallery/feed.json + index.html <!-- instagram:* --> markers
│   ├── review.mjs                 Interactive terminal reviewer -> studio-tools/reviewed.json
│   ├── whatsapp-preview.mjs       Extracts 46 EL-<shortcode> WhatsApp catalog records from index.html
│   ├── package.mjs                Builds _site/, injects GoatCounter & developer/config.json
│   └── *.test.mjs                 10 automated tests (sync, review, spatial-regression)
│
├── /tools/                        (Local asset/markup generators — omitted from _site/)
│   ├── build-slates.mjs           Crops index.html 46 product slides -> assets/slates/s01..s46.webp (480x480)
│   ├── render-streams-html.mjs    Renders 2x3 .stream-group HTML -> index.html <!-- showcase:streams --> markers
│   ├── generate-parallax-assets.py Vertex AI gemini-nano-banana-3 asset generator
│   └── optimize-assets.mjs        Rebuilds assets/parallax/*.webp + .avif + manifest.json from design-assets/masters/
│
└── /design-assets/masters/        (253 MB raw PNG masters, .gitignored, omitted from _site/)
```

---

## 2. Homepage (`/`) Scroll Chapter Geometry & Interactive Endpoints

| Section | Selector & Background | Key Triggers & Destinations | Navigation / Accessibility Footprint |
|---|---|---|---|
| **Global Shell** | `.skip` (`#main`), `.header` (`position: absolute`, `min-height: 96px`) | Brand `a[href="#top"]`, `button[data-save]` (vCard download) | `3` initial Tab stops; `#main` lacks `tabindex="-1"` |
| **Ch. 1 Hero** | `#connect` (`#090b09`, `124svh` desktop / stacked `<=960px`) | `Help me choose a gift or logo` (`[data-choose]`), `See what we make ↓` (`#offers`), `Try Idea Studio →` (`idea-studio/`) | Drops direct WhatsApp catalogue CTA in first viewport; no anchor to `#connect-channels` |
| **Ch. 2A Offers** | `#offers` (`#0d110d`, static 2-col layout `>=1120px`) | Card 01 `Browse gallery ↓` (`#work`), Card 02 `Help me choose` (`[data-choose]`), Card 03 `Open Idea Studio →` (`idea-studio/`), 3 `.offers-pills` | Calm, static; clear 3-card structure |
| **Ch. 2B 3D Streams** | `#showcase-3d` (`#090b09`, 2 lanes `A+A+A`, 138 imgs) | `#stream-toggle`, `Browse WhatsApp catalogue ↗`, 46 `.slate-link[data-target-slide]` jumping to `#work` | `48` primary Tab stops (clones skipped cleanly via `tabindex="-1"`); `#stream-toggle` active even in reduced motion |
| **Ch. 3 Catalog** | `.surface-limestone` (`#f4f1ea`) > `#work` | `#previous`, `#next`, `#product-track` (`46` `.product-slide` + JS-injected `.product-enquiry` WhatsApp links), `#carousel-autoplay`, IG profile, `<details class="work-archive">` (`50` IG links + `[data-project]`) | **98 Tab stops** visible (`149` if archive opened); all 46 items also sit directly above in `#showcase-3d` |
| **Ch. 4 Connect & Footer** | `#connect-channels` + `#invite` + `<footer>` (`#090b09`) | `4` `.contact-tile` (`wa`, `ig`, `mail`, `phone`), `3` `.save-strip` actions, `2` `.discovery-actions`, Pinterest search link, `[data-choose]`, `developer/` | Contact tiles sit **4 full chapters down** with no Hero/Dock shortcut; exposes `developer/` publicly |
| **Persistent Dock** | `nav.dock` (fixed bottom, `z-index: 40`) | `Showcase` (`#showcase-3d`), `Creations` (`#work`), `Save` (`[data-save]`), `Share` (`[data-share]`) | Hidden at top via `opacity: 0` without `visibility: hidden`/`inert` (remains Tab-focusable when invisible!); active highlight stuck on `Creations` inside Ch. 4 |
| **Modal** | `dialog#project-dialog` (`showModal()`) | `chooseGroups` 1-based picks (`1..31` curated only) -> Step 2 details -> `wa.me/916369211299?text=...` | Excludes synced `01..15` Instagram posts from examples; lacks WhatsApp 2000-char length guard |

---

## 3. Page-Wide Endpoint Duplication Inventory
- `wa.me/916369211299`: `1` contact tile + `46` injected `.product-enquiry` links + modal + Idea Studio (`48+` paths)
- `wa.me/c/916369211299` (Catalogue): **`1`** text link (`#showcase-3d:181` only — absent from Hero, `#offers`, and `#connect-channels`)
- `[data-choose]` (`Help me choose`): **`4`** buttons (`Hero`, `#offers`, `#connect-channels`, `#invite`) + `[data-project]` inside `#work` archive (`5` triggers total)
- `idea-studio/`: **`3`** links (`Hero`, `#offers`, `#connect-channels`) — omitted from `.dock`
- `[data-save]` / `[data-share]`: **`3`** triggers each (`Header`/`.save-strip`/`Footer`/`.dock`)
- **All 46 Products Rendered 3× on `/`:** Floating slates (`#showcase-3d`, `46` primary) → Photo cards (`#work`, `46`) → Category list (`work-archive`, `50` links). Total `/` Tab stops = **`174`** (`225` with archive open).
