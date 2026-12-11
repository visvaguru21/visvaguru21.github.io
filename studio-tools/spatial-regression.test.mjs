import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCatalog } from './render-catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const VALID_CATEGORIES = new Set(['gifts', 'return', 'business', 'decor']);
const VALID_CROP_BIASES = new Set(['top', 'center', 'bottom']);

test('gallery/catalog.json satisfies schema, >= 30 floor, unique codes, and local assets exist', async () => {
  const catalog = JSON.parse(await readFile(path.join(root, 'gallery', 'catalog.json'), 'utf8'));
  assert.ok(Array.isArray(catalog) && catalog.length >= 30, `Expected >= 30 catalog items, got ${catalog?.length}`);

  const seenCodes = new Set();
  for (const item of catalog) {
    assert.ok(item.code && /^[\w-]+$/.test(item.code), `Invalid code: ${item.code}`);
    assert.ok(!seenCodes.has(item.code), `Duplicate catalog code: ${item.code}`);
    seenCodes.add(item.code);

    assert.ok(typeof item.title === 'string' && item.title.trim(), `Missing title for ${item.code}`);
    assert.ok(typeof item.caption === 'string' && item.caption.trim(), `Missing caption for ${item.code}`);
    assert.ok(VALID_CATEGORIES.has(item.category), `Invalid category "${item.category}" for ${item.code}`);
    assert.ok(VALID_CROP_BIASES.has(item.cropBias ?? 'center'), `Invalid cropBias "${item.cropBias}" for ${item.code}`);
    assert.ok(
      typeof item.instagramUrl === 'string' && item.instagramUrl.startsWith('https://www.instagram.com/'),
      `Invalid instagramUrl for ${item.code}`,
    );
    assert.ok(
      typeof item.src === 'string' && /^(?:assets|gallery\/images)\/[\w.-]+\.(?:jpg|png|webp)$/.test(item.src),
      `Invalid src path "${item.src}" for ${item.code}`,
    );
    assert.ok(
      item.published === null || (typeof item.published === 'string' && Number.isFinite(Date.parse(item.published))),
      `Invalid published timestamp for ${item.code}`,
    );
    assert.equal(typeof item.imported, 'boolean', `Missing boolean imported flag for ${item.code}`);
    await stat(path.join(root, item.src));
  }
});

test('whatsapp-preview parses all canonical catalog creations with EL-<code> prefixes', async () => {
  const catalog = JSON.parse(await readFile(path.join(root, 'gallery', 'catalog.json'), 'utf8'));
  const output = execFileSync(process.execPath, ['studio-tools/whatsapp-preview.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  const parsed = JSON.parse(output);
  assert.equal(parsed.length, catalog.length);
  assert.ok(parsed.length >= 30);
  for (let i = 0; i < catalog.length; i++) {
    assert.equal(parsed[i].code, `EL-${catalog[i].code}`);
    assert.equal(parsed[i].title, catalog[i].title);
    assert.equal(parsed[i].category, catalog[i].category);
    assert.ok(parsed[i].source.startsWith('https://www.instagram.com/'));
    await stat(parsed[i].cover);
  }
});

test('index.html preserves renderCatalog idempotency and all local asset references exist', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  const catalog = JSON.parse(await readFile(path.join(root, 'gallery', 'catalog.json'), 'utf8'));
  assert.equal(renderCatalog(html, catalog), html);

  const slides = [...html.matchAll(/<article class="product-slide"[^>]*>/g)];
  assert.equal(slides.length, catalog.length);

  const localRefs = [
    ...html.matchAll(/(?:src|href)="(assets\/[^"]+|styles\/[^"]+|gallery\/images\/[^"]+)"/g),
  ].map(m => m[1]);
  assert.ok(localRefs.length >= catalog.length);
  for (const rel of localRefs) {
    await stat(path.join(root, rel));
  }
});

test('parallax manifest contains only hero-concept derivatives on disk without legacy layers or slates', async () => {
  const manifest = JSON.parse(await readFile(path.join(root, 'assets', 'parallax', 'manifest.json'), 'utf8'));
  const layers = manifest.layers || {};
  assert.deepEqual(Object.keys(layers), ['hero-concept']);

  const hero = layers['hero-concept'];
  assert.ok(Array.isArray(hero.webp) && hero.webp.length >= 3, 'Missing hero-concept WebP variants');
  assert.ok(Array.isArray(hero.avif) && hero.avif.length >= 3, 'Missing hero-concept AVIF variants');
  for (const width of [1024, 1280, 1920]) {
    assert.ok(hero.webp.some(v => v.width === width), `Missing hero-concept ${width}w WebP`);
    assert.ok(hero.avif.some(v => v.width === width), `Missing hero-concept ${width}w AVIF`);
  }
  for (const variant of [...hero.webp, ...hero.avif]) {
    await stat(path.join(root, variant.path));
  }

  await assert.rejects(stat(path.join(root, 'assets', 'slates')));
  await assert.rejects(stat(path.join(root, 'eleven-layers-black.svg')));
});

test('index.html and idea-studio/index.html satisfy decluttered IA, CSP hygiene, and dock contracts', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');

  // Inverted legacy / private route assertions
  assert.ok(!html.includes('developer/'), 'index.html must not contain developer/ links');
  assert.ok(!html.includes('#showcase-3d') && !html.includes('id="showcase-3d"'), 'index.html must not contain #showcase-3d');
  assert.ok(!html.includes('#project-dialog') && !html.includes('id="project-dialog"'), 'index.html must not contain #project-dialog');
  assert.ok(!html.includes('work-archive'), 'index.html must not contain work-archive');
  assert.ok(!html.includes('#connect-channels') && !html.includes('id="connect-channels"'), 'index.html must not contain #connect-channels');

  // Zero inline executable <script> and zero style= attributes
  const inlineJsScripts = [...html.matchAll(/<script\b(?![^>]*\btype="application\/ld\+json")(?![^>]*\bsrc=)[^>]*>/gi)];
  assert.equal(inlineJsScripts.length, 0, 'index.html must contain zero inline executable <script> tags');
  assert.ok(html.includes('<script type="module" src="assets/js/card-app.mjs"></script>'), 'Missing card-app.mjs module script');
  assert.ok(!/\sstyle\s*=/i.test(html), 'index.html must not contain inline style= attributes');

  // Clean #hero -> #work -> #connect anchor map
  const heroPos = html.indexOf('id="hero"');
  const workPos = html.indexOf('id="work"');
  const connectPos = html.indexOf('id="connect"');
  assert.ok(heroPos !== -1 && workPos > heroPos && connectPos > workPos, 'Sections must order #hero -> #work -> #connect');
  assert.ok(html.includes('href="#work"'), 'Missing #work anchor');
  assert.ok(html.includes('href="#connect"'), 'Missing #connect anchor');
  assert.ok(html.includes('id="work-show-all"'), 'Missing #work-show-all toggle');

  // Floating dock starts inert and contains the 4 expected controls
  const dockMatch = html.match(/<nav class="dock"[^>]*>[\s\S]*?<\/nav>/);
  assert.ok(dockMatch, 'Missing .dock nav');
  assert.ok(/\binert\b/.test(dockMatch[0]), '.dock must carry inert initially at scrollY = 0');
  assert.ok(dockMatch[0].includes('href="#work"'), '.dock missing #work link');
  assert.ok(dockMatch[0].includes('href="idea-studio/"'), '.dock missing idea-studio/ link');
  assert.ok(dockMatch[0].includes('href="#connect"'), '.dock missing #connect link');
  assert.ok(dockMatch[0].includes('data-save'), '.dock missing data-save button');

  // Filter chips cover all 4 canonical categories
  for (const filter of ['all', 'gifts', 'return', 'business', 'decor']) {
    assert.ok(html.includes(`data-filter="${filter}"`), `Missing filter chip ${filter}`);
  }

  // Idea Studio HTML checks
  const studioHtml = await readFile(path.join(root, 'idea-studio', 'index.html'), 'utf8');
  const studioInlineScripts = [...studioHtml.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>/gi)];
  assert.equal(studioInlineScripts.length, 0, 'idea-studio/index.html must contain zero inline <script> tags');
  assert.ok(studioHtml.includes('<script type="module" src="studio.mjs"></script>'), 'Missing studio.mjs module script');
  assert.ok(!/\sstyle\s*=/i.test(studioHtml), 'idea-studio/index.html must not contain inline style= attributes');
  assert.ok(studioHtml.includes('value="business"'), 'idea-studio missing business category');
  assert.ok(studioHtml.includes('class="more-details optional-chatgpt"'), 'idea-studio missing collapsible optional ChatGPT drawer');
});

test('package.mjs builds _site excluding /developer/, injects strict _headers CSP, GoatCounter hooks, and rewrites base URL', async t => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'studio-package-test-'));
  t.after(() => rm(tempDir, { recursive: true, force: true }));

  for (const entry of ['index.html', 'assets', 'gallery', 'idea-studio', 'developer', 'styles', 'studio-tools']) {
    await cp(path.join(root, entry), path.join(tempDir, entry), { recursive: true });
  }

  const customBase = 'https://elevenlayers.pages.dev';
  execFileSync(process.execPath, ['studio-tools/package.mjs', '--base-url', `${customBase}/`], {
    cwd: tempDir,
    env: { ...process.env, GOATCOUNTER_CODE: 'test-studio' },
    stdio: 'pipe',
  });

  const siteDir = path.join(tempDir, '_site');
  for (const expected of [
    'index.html',
    '_headers',
    'styles/spatial.css',
    'assets/js/card-app.mjs',
    'assets/parallax/manifest.json',
    'gallery/catalog.json',
    'idea-studio/index.html',
    'idea-studio/studio.mjs',
    'idea-studio/mark-light.svg',
  ]) {
    await stat(path.join(siteDir, expected));
  }

  await assert.rejects(stat(path.join(siteDir, 'developer')), 'developer/ must be excluded from _site');
  await assert.rejects(stat(path.join(siteDir, 'eleven-layers-black.svg')), 'eleven-layers-black.svg must not exist in _site');
  await assert.rejects(stat(path.join(siteDir, 'assets', 'slates')), 'assets/slates must not exist in _site');
  await assert.rejects(stat(path.join(siteDir, 'tools')), 'tools/ must not leak into _site');
  await assert.rejects(stat(path.join(siteDir, 'design-assets')), 'design-assets/ must not leak into _site');

  const headers = await readFile(path.join(siteDir, '_headers'), 'utf8');
  assert.ok(headers.includes('Content-Security-Policy:'), 'Missing Content-Security-Policy in _site/_headers');
  assert.ok(!headers.includes("'unsafe-inline'"), "CSP must not allow 'unsafe-inline'");
  assert.ok(!headers.includes('data:'), 'CSP must not allow data: URIs');
  assert.ok(headers.includes("script-src 'self' https://gc.zgo.at"), 'CSP must lock script-src to self and gc.zgo.at');
  assert.ok(headers.includes("object-src 'none'"), "CSP must enforce object-src 'none'");
  assert.ok(headers.includes("base-uri 'none'"), "CSP must enforce base-uri 'none'");
  assert.ok(headers.includes("frame-ancestors 'none'"), "CSP must enforce frame-ancestors 'none'");
  assert.ok(headers.includes('/assets/parallax/*'), 'Missing parallax cache rule in _site/_headers');

  const builtHome = await readFile(path.join(siteDir, 'index.html'), 'utf8');
  for (const channel of ['whatsapp', 'instagram', 'email', 'phone']) {
    assert.ok(builtHome.includes(`data-goatcounter-click="contact-${channel}"`), `Missing GoatCounter hook for ${channel}`);
  }
  assert.ok(builtHome.includes('https://test-studio.goatcounter.com/count'), 'Missing GoatCounter script on _site/index.html');
  assert.ok(builtHome.includes(`<link rel="canonical" href="${customBase}/">`), 'Canonical URL not rewritten on _site/index.html');
  assert.ok(builtHome.includes(`<meta property="og:url" content="${customBase}/">`), 'og:url not rewritten on _site/index.html');
  assert.ok(
    builtHome.includes(`<meta property="og:image" content="${customBase}/assets/parallax/hero-concept-1280w.webp">`),
    'og:image not rewritten on _site/index.html',
  );
  assert.ok(
    builtHome.includes(`<meta name="twitter:image" content="${customBase}/assets/parallax/hero-concept-1280w.webp">`),
    'twitter:image not rewritten on _site/index.html',
  );
  assert.ok(builtHome.includes(`"url":"${customBase}/"`), 'JSON-LD url not rewritten on _site/index.html');

  const builtStudio = await readFile(path.join(siteDir, 'idea-studio', 'index.html'), 'utf8');
  assert.ok(builtStudio.includes('https://test-studio.goatcounter.com/count'), 'Missing GoatCounter script on _site/idea-studio/index.html');
  assert.ok(builtStudio.includes('data-goatcounter-click="studio-whatsapp"'), 'Missing studio-whatsapp GoatCounter hook');
  assert.ok(builtStudio.includes('data-goatcounter-click="studio-instagram"'), 'Missing studio-instagram GoatCounter hook');
  assert.ok(
    builtStudio.includes(`<link rel="canonical" href="${customBase}/idea-studio/">`),
    'Canonical URL not rewritten on _site/idea-studio/index.html',
  );

  // Also verify SITE_BASE_URL env override works when --base-url CLI flag is omitted
  const envBase = 'https://preview.elevenlayers.dev';
  execFileSync(process.execPath, ['studio-tools/package.mjs'], {
    cwd: tempDir,
    env: { ...process.env, SITE_BASE_URL: `${envBase}/` },
    stdio: 'pipe',
  });
  const envHome = await readFile(path.join(siteDir, 'index.html'), 'utf8');
  const envStudio = await readFile(path.join(siteDir, 'idea-studio', 'index.html'), 'utf8');
  assert.ok(envHome.includes(`<link rel="canonical" href="${envBase}/">`), 'SITE_BASE_URL did not rewrite _site/index.html');
  assert.ok(envStudio.includes(`<link rel="canonical" href="${envBase}/idea-studio/">`), 'SITE_BASE_URL did not rewrite _site/idea-studio/index.html');
});
