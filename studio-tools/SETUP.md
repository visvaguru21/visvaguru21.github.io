# Studio Card & Tooling Setup

## Overview

Eleven Layers Studio is a static web card (`/`), a 3-step custom commission configurator (`/idea-studio/`), and a local Node 22 tooling suite (`studio-tools/`) with zero external npm dependencies.

The public build outputs to `_site/` for Cloudflare Pages (or GitHub Pages) via `node studio-tools/package.mjs`. The local `/developer/` dashboard stays in the repository for studio operators and is **excluded** from `_site/`.

## Canonical Catalog & Instagram Sync

All studio creations live in `gallery/catalog.json` using the canonical schema (`code`, `title`, `caption`, `category` in `gifts | return | business | decor`, `src`, `instagramUrl`, `published`, `imported`, `cropBias`).

- **Render homepage slides:** `node studio-tools/render-catalog.mjs --apply` updates `<!-- catalog:slides --> ... <!-- /catalog:slides -->` inside `index.html` directly from `gallery/catalog.json`.
- **Append-only Instagram sync:** `node studio-tools/sync.mjs <manifest.json> [--apply]` merges new verified Instagram posts by `code` (preserving all curated items untouched, null-safe sorting newest-first), writes cover images to `gallery/images/`, updates `gallery/catalog.json`, and re-renders `index.html`. Add `#skipsite` in an Instagram caption to exclude a post.
- **Review workflow:** `node studio-tools/review.mjs` (`open`, `skip`, `include`, `cover`, `retry`, `manifest`, `verify`) tracks review state locally in `.studio-review/state.json` and verifies live deployments against `SITE_BASE_URL` (default `https://visvaguru21.github.io`).
- **WhatsApp Business catalog preview:** `node studio-tools/whatsapp-preview.mjs [review-manifest.json]` validates catalog entries and emits `EL-<code>` product payloads.

## Building & Deploying (`_site/`)

```sh
# 1. Run regression, sync, review, and packaging tests
node --test studio-tools/*.test.mjs

# 2. Build public _site/ bundle (omits developer/ and injects _site/_headers)
node studio-tools/package.mjs

# Optional: target Cloudflare Pages preview/production domain
SITE_BASE_URL=https://elevenlayers3d-studio.pages.dev node studio-tools/package.mjs
# or:
node studio-tools/package.mjs --base-url https://elevenlayers3d-studio.pages.dev

# 3. One-command test + build + Cloudflare Pages deploy (requires `npx wrangler login`)
node studio-tools/deploy.mjs

# 4. Open local Developer Dashboard with live GoatCounter stats viewer
node studio-tools/dev-dashboard.mjs
```

`package.mjs` copies only public entries (`index.html`, `assets`, `gallery`, `idea-studio`, `styles`), rewrites canonical/OG/JSON-LD URLs on `/` and `/idea-studio/`, writes `_site/_headers` with strict CSP (no `'unsafe-inline'`, no `data:` URIs) and `/assets/parallax/*` caching headers, and excludes `developer/`.

## Visitor Insights & Local Developer Dashboard (GoatCounter)

`deploy.mjs` defaults `GOATCOUNTER_CODE` to `elevenlayers3d` (override with `GOATCOUNTER_CODE=...` or `--goatcounter <code>` when calling `deploy.mjs`, or via env var on `package.mjs`):

- Homepage (`_site/index.html`): injects `count.js` and `data-goatcounter-click` hooks for `hero-whatsapp`, `catalog-whatsapp`, `whatsapp-catalogue`, `contact-whatsapp`, `contact-instagram`, `contact-email`, and `contact-phone`.
- Idea Studio (`_site/idea-studio/index.html`): injects `count.js` and `data-goatcounter-click` hooks for `studio-whatsapp` and `studio-instagram`.
- Local Developer Dashboard (`http://127.0.0.1:4174/developer/` via `node studio-tools/dev-dashboard.mjs`): lets operators paste a read-only GoatCounter API token (`localStorage` only, never committed to Git) to view live pageviews, button conversion taps, referrers, locations, and devices.
