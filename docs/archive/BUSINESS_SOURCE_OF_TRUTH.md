> **SUPERSEDED — HISTORICAL ONLY:** Replaced by docs/designs/UX_WORKFLOW_AND_DECLUTTER_PLAN.md.

# Business Source of Truth — Eleven Layers Studio

> **Gate 1 Memory Anchor:** Audited from commit `15f45ea86209fb27f750ea21250d07dcc0230fde` of `https://github.com/visvaguru21/visvaguru21.github.io.git` and verified via EGM Goldfish codebase audit. Every visual metaphor, 3D parallax layer, headline, interactive flow, and automation hook in the redesign MUST preserve and serve the verified facts below.

---

## 1. Business Identity & Core Offer

- **Brand Name:** Eleven Layers / Eleven Layers Studio (`@eleven.layers.3d`)
- **Location:** Tamil Nadu, India (*"Tamil Nadu, India · Designed & printed with care"*)
- **Core Offering:** Bespoke 3D printing studio creating personalized physical objects layer by layer:
  1. **Personal Gifts & Keepsakes:** Photo-to-3D couple/engagement miniatures, portrait miniatures, backlit photo lithophanes, name piggy banks, name keychains with charms, heart photo magnets, personalized key holders, gift stands.
  2. **Return Gifts & Play:** Temple photo fridge magnets, mini flower-vase magnets, magnetic name designs, mini temple kumkum boxes, animal puzzles, animal figures, fidget clicker keychains (waffle heart, clicker friends, ghost, candy, cloud/heart/star, macaroon), reusable 3D-printed colouring sets, tic-tac-toe puzzle keychains.
  3. **Business Branding & Desk Pieces:** Custom 3D wall logos (e.g., dermatology clinic, Dhee Cakes, Peekaboo school), corporate logo pen stands, profession-specific pen stands (dentist, school), custom 3D wall frames.
  4. **Sculptural, Devotional & Home Creations:** Twisted flower vases, praying-hands vases, Vinayagar idols, Krishna creations, Lakshmi kumkum holders, Buddha pot stands, elephant tealight holders, everyday essentials trays, storage racks, spoon stands.
  5. **Original Custom Commissions:** Customer-supplied references, Pinterest ideas, photos, or 3D files evaluated and modeled with the studio.
- **Brand Voice & Tone:**
  - Warm, personal, craft-forward, and honest (*"Ideas, made tangible."*, *"Made personal. Layer by layer."*, *"Design. Print. Personalize."*).
  - Supports **English and தமிழ் (Tamil)** input in Idea Studio (`"Your idea · English, தமிழ், or both"`).
  - **Engineering & Craft Honesty Guardrail:** Concept images and AI prompts are explicitly framed as *visual concept references*—never claimed as validated CAD, print-ready geometry, strength certification, or tested watertightness. The studio confirms geometry, material, feasibility, price, and timing directly in chat.
- **Primary Conversion Channels (Immutable Endpoints):**
  - **WhatsApp Business Chat:** `https://wa.me/916369211299` (used with `?text=...` for prefilled enquiries)
  - **WhatsApp Business Catalogue:** `https://wa.me/c/916369211299`
  - **Instagram Profile:** `https://www.instagram.com/eleven.layers.3d/`
  - **Email:** `elevenlayers.studio@gmail.com` (`mailto:elevenlayers.studio@gmail.com`)
  - **Phone:** `+91 6369211299` (`tel:+916369211299`)
  - **Canonical Production Origin:** `https://visvaguru21.github.io`

---

## 2. Content & Copy Inventory

### Route 1: `/` (`index.html` — Digital Studio Card)
- **Header:**
  - Inline Eleven Layers SVG brand mark (`viewBox="75 315 1110 550"`) linking to `#top` (`aria-label="Eleven Layers home"`)
  - Micro tagline: `"Your digital studio card"`
  - Primary utility button: `"Save contact"` (`[data-save]`) — generates and downloads `Eleven_Layers_Studio.vcf` (vCard 3.0)
- **Hero Section (`#connect`):**
  - Eyebrow: `"Eleven Layers · 3D printing studio"` (with live status dot)
  - Headline (`h1#hero-title`): `"Ideas, made tangible."`
  - Intro copy: `"Personalized gifts. Distinctive brand identities. Custom 3D printing, made for you."`
  - Catalogue CTA: `"Browse WhatsApp catalogue ↗"` (`https://wa.me/c/916369211299`)
  - Hero actions: `"Help me choose ↗"` (`[data-choose]`), `"Explore our creations ↓"` (`href="#work"`)
  - Location footer: `"Tamil Nadu, India · Designed & printed with care"`
- **Contact Grid (`.contact-grid`):**
  - `class="contact-tile wa"`: **WhatsApp** — *"Let’s talk about your idea"*
  - `class="contact-tile ig"`: **Instagram** — *"@eleven.layers.3d"*
  - `class="contact-tile mail"`: **Email** — *"elevenlayers.studio@gmail.com"*
  - `class="contact-tile phone"`: **Call us** — *"+91 6369211299"*
- **Save Strip (`.save-strip`):**
  - Copy: *"More than a visiting card. A connection worth keeping."*
  - Actions: `"Save contact"` (`[data-save]`), `"Share this card"` (`[data-share]`), `"Copy email"` (`#copy-email`)
- **Discovery Actions (`.discovery-actions`):**
  - `"Help me choose"` (`[data-choose]`): *"A few ideas for your gift, brand, or occasion"*
  - `"Visualise my idea"` (`href="idea-studio/"`): *"Your words. A prompt. A new possibility."*
  - Inspiration link: *"You don’t know what you need? Explore Pinterest ↗"* (`https://in.pinterest.com/search/pins/?q=trending%203d%20printed%20ideas&rs=typed`)
- **Creations Showcase (`#work`):**
  - Eyebrow: `"A little of what we make"`
  - Heading (`h2#work-title`): `"Made personal. Layer by layer."`
  - Intro: `"Real ideas from our studio’s Instagram."`
  - Carousel (`#product-track`): **46 creations total** — **15** auto-synced Instagram posts (`data-imported`, `gallery/images/<shortcode>.jpg`, mirrored in `gallery/feed.json`) + **31** curated studio creations (`assets/studio-01.jpg` through `studio-31.jpg`, starting with `Lakshmi kumkum holder` at curated position 1), each with `.photo-number` (`01`–`46`), Instagram permalink, title, and runtime-injected `"Ask on WhatsApp ↗"` `.product-enquiry` link.
  - Controls: `#carousel-counter` (`01 / 46`), `#previous`, `#next`, `#carousel-progress`, `#carousel-autoplay` (Pause/Play, `22px/s` drift), `"See more on Instagram ↗"`.
  - Expandable Archive (`<details class="work-archive">`): `"Explore the published work archive"` with 5 groups (*Latest from Instagram*, *Personalized keepsakes*, *Business & desk projects*, *Return gifts & play*, *More published designs*) + `"Have a design of your own? Let’s make it personal ↗"` (`[data-project="Custom 3D printing"]`).
- **Invitation CTA (`.invitation`):**
  - Heading (`h2#invite-title`): `"Something only you could imagine?"`
  - Copy: `"A photo, a name, a logo, or an idea. Let’s give it shape."`
  - CTA: `"Help me choose ↗"` (`[data-choose]`)
- **Footer & Floating Dock:**
  - Footer: `"© 2026 Eleven Layers Studio · Design. Print. Personalize."`, `+91 6369211299`, `"Email us ↗"`, `"Pass it on ↗"` (`[data-share]`), `"Developer"` (`href="developer/"`).
  - Floating Dock (`.dock`): `Connect` (`#connect`), `Creations` (`#work`), `Save` (`[data-save]`), `Share` (`[data-share]`).
- **Help Me Choose Modal (`#project-dialog`):**
  - Step 1 of 2 (*"Let’s find your next idea."*): Category (`personal`, `return`, `business`, `custom`, `unsure`) + 3 dynamic examples indexed from `.product-slide:not([data-imported])` (`chooseGroups`, up to 1-based index `29`) + `"I’m open to ideas"`.
  - Step 2 of 2 (*"Make it yours."*): Optional `Quantity`, `Needed by`, `Approximate budget`, `Anything you have in mind?` -> opens `https://wa.me/916369211299?text=...`.

### Route 2: `/idea-studio/` (`idea-studio/index.html` — Interactive Concept Prompt & Enquiry Builder)
- **Header:** Logo (`mark.svg`, `viewBox="75 315 1110 550"`) linking `../`, `"← Studio card"`, `"Reset draft"` (`#reset-draft`).
- **Intro:** Eyebrow `"Eleven Layers · Idea Studio"`, H1 `"A little spark. A new possibility."`, note `"Your words. Your imagination. Let’s give your next creation a direction."`
- **4-Step Interactive Wizard (`.studio-card` + `.step-nav`):**
  - `01 Describe`: Idea textarea (`maxlength="4000"`, English/தமிழ்), 3 sample buttons (`miniature`, `vase`, `accessory`), 5 category radios (`miniature`, `vase`, `gift`, `accessory`, `custom`).
  - `02 Shape`: Dynamic template fields (`COMMON_FIELDS` + category fields) + `#reference-mode` (`unspecified`, `will_attach`, `fictional`) for miniatures.
  - `03 Visualise`: Editable prompt built by `buildIdeaPrompt()`, copy/select/download `.txt` brief (`Eleven_Layers_My_Idea.txt`)/rebuild buttons, `"Copy prompt & open ChatGPT ↗"` (`https://chatgpt.com/`), `"I have my image — continue →"` / `"Continue without an AI image"`.
  - `04 Chat`: Optional order requirements (`order-quantity`, `order-date`, `order-budget`, `order-notes`), editable enquiry via `buildEnquiryMessage()`, stale-enquiry banner, `"Continue on WhatsApp ↗"` (URL or clipboard fallback when the full `https://wa.me/...?text=...` URL exceeds `MAX_CHAT_LINK_LENGTH = 2000`), `"Copy enquiry & open Instagram ↗"`.
- **Sticky Summary Sidebar (`.studio-aside`):** Live category & idea preview, 3 stacked CSS layer marks, 3 studio thumbnails (`studio-03.jpg`, `studio-24.jpg`, `studio-07.jpg`), Pinterest link.
- **Tab Persistence:** `sessionStorage` key `eleven-layers.idea-studio.v1` (`PROMPT_VERSION = 'eleven-layers-concept/1.0.0'`).

### Route 3: `/developer/` (`developer/index.html` — Private Studio Operations Dashboard)
- `noindex,nofollow`, `no-referrer`, strict CSP (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'`).
- **16 copyable studio update prompts** across 5 groups (`3` Start a review + `3` Edit the review + `2` Publish + `4` WhatsApp Business catalog + `4` Check or revisit posts) for `eleven-layers-update` skill.
- Live **Gallery insights** (fetches `../`, counts `#product-track .product-slide` and `[data-imported]`, previews top 3 images).
- **Recent updates** (fetches GitHub Actions workflow runs for `visvaguru21/visvaguru21.github.io`).
- **Visitors & contact taps** (reads `config.json` for optional GoatCounter report link).

---

## 3. Technical & Functional Map (Zero-Regression Regex & API Contracts)

| System / File | Purpose | Immutable Contracts That Must Not Break |
|---|---|---|
| `.github/workflows/studio-card.yml` | CI test & deploy (`main`) | Runs `node --test studio-tools/*.test.mjs` and `node studio-tools/package.mjs` on Node 22 (no `npm install` step by default); deploys `_site/` |
| `studio-tools/package.mjs` | Static site assembler (`_site/`) | Copies allowlisted paths to `_site/`; writes `_site/developer/config.json`; regex-matches exact `class="contact-tile (wa\|ig\|mail\|phone)"` (closing quote immediately after channel key!) and `</head>` on BOTH `_site/index.html` AND `_site/idea-studio/index.html` |
| `studio-tools/sync.mjs` + `sync.test.mjs` | Instagram gallery & archive HTML updater | Requires `<!-- instagram:slides -->...<!-- /instagram:slides -->`, `<!-- instagram:archive -->...<!-- /instagram:archive -->`, `<h3>Latest from Instagram</h3>`, `id="carousel-counter" aria-live="off">01 / NN` (exact attribute order & plain text). Curated slides MUST start with `<article class="product-slide" aria-label="\d+ of \d+: ...` (no attributes between `class` and `aria-label`), contain `<span class="photo-number">NN</span>`, keep `Lakshmi kumkum holder` as the 1st curated slide, preserve 1-based `chooseGroups` order up to index `29`, and `index.html` MUST contain the substring `.product-slide:not([data-imported])` |
| `studio-tools/review.mjs` + `review.test.mjs` | Staged Instagram review & live verification | `verifyCard()` asserts `<article class="product-slide" data-imported\b[^>]*>[\s\S]*?<\/article>` contains `href="<permalink>"` and `src="<gallery/images/...>"` |
| `studio-tools/whatsapp-preview.mjs` | WhatsApp catalog manifest exporter | Inside every `<article class="product-slide">`, requires `<img src="(assets\|gallery/images)/...\.(jpg\|png\|webp)">` with `src` as the **first** attribute, `<h3>Title</h3>` with no nested tags/attributes, and the Instagram `<a ... href="...">` as the **first** `<a>` |
| `developer/dashboard.mjs` | Live site gallery counter | Fetches `../` and parses `#product-track .product-slide`, `[data-imported]`, `img[src]`, `h3` |
| `idea-studio/lib/*.mjs` | Pure ESM prompt & handoff logic | `templates.mjs`: `PROMPT_VERSION`, `PROVIDER`, `LIMITS`, `COMMON_FIELDS`, `TEMPLATES`, `REFERENCE_MODES`. `prompt-builder.mjs`: `IdeaInputError`, `getTemplateFields`, `normalizeIdea`, `buildIdeaPrompt`. `chat-handoff.mjs`: `CHAT_CHANNELS`, `MAX_CHAT_LINK_LENGTH` (2000 on full URL), `buildEnquiryMessage`, `createMessageHandoff`, `buildChatHandoff` |
| **SEO & Metadata Baseline** | Search & sharing integrity | Preserve `<html lang="en">`, `<title>`, `<meta name="description">`, `<meta name="theme-color">`, skip links, ARIA landmarks/live regions, `prefers-reduced-motion`. **Upgrades for `/`**: add `<link rel="canonical">`, OpenGraph (`og:*`), Twitter Card, SVG favicon, `LocalBusiness` JSON-LD |

---

## 4. Brand DNA Baseline & Luxury Elevation Strategy

- **Existing Visual DNA:**
  - **Root Logo (`eleven-layers-black.svg`):** `width="8192" height="8192" viewBox="0 0 1254 1254"`, geometric stacked-slice `11` mark (`symbol-0-1..4`, `symbol-198-1..4`) over `ELEVEN LAYERS` wordmark; `idea-studio/mark.svg` and inline `index.html` SVG crop tightly to `viewBox="75 315 1110 550"` with `#000000` fill.
  - **Existing Palette:** Homepage `#f5f3ee` paper, `#191b19` ink, `#53662f` accent, `#daeeae` lime, `#e5eadb` sage, `#74766e` muted, `#dbdcd4` line (`idea-studio/studio.css` uses `#191e18` ink, `#e9eedf` sage, `#34452c` dark).
  - **Existing Fonts:** `Manrope` (display, `-4px` on `/`, `-3px` on `/idea-studio/`) + `DM Sans` (body).
  - **Existing Product Photography:** Bright, warm-toned tabletop & studio shots of tactile FDM prints (white/cyan miniatures, textured turquoise spiral vases, pastel/chocolate waffle-heart clickers, devotional idols, custom signage).
- **Strategic Top-1% Upgrade Direction:**
  - **Dimensional Obsidian Atelier:** Deep atmospheric obsidian (`#090B09`) and basalt (`#121612`) canvas with warm limestone ink (`#F4F1EA`), luminous celadon/lime accents (`#D8F0A8`), and moss highlights (`#85A354`). Recolor inline brand `<svg>` to `fill="currentColor"` (`#F4F1EA`) and ship a light SVG mark for `idea-studio/` so logos remain razor-sharp on dark surfaces.
  - **Craft-Grounded Framing:** Frame the bright existing studio product photos inside calibrated basalt mats with dark-ink badges so daylight photography complements the atmospheric dark stage without harsh contrast clash.
