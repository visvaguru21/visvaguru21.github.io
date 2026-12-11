import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareCatalog, mergeCatalog, preparePost } from './sync.mjs';
import { renderCatalog } from './render-catalog.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const catalog = JSON.parse(readFileSync(new URL('../gallery/catalog.json', import.meta.url), 'utf8'));

const entry = {
  permalink: 'https://www.instagram.com/reel/ABC123/?igsh=example',
  published: '2026-11-29',
  caption: 'பெயர் <Box>',
  title: 'பெயர் <Box>',
  cover: '/tmp/example.jpg',
};

test('normalizes verified metadata, skips duplicates and honors #skipsite', () => {
  assert.deepEqual(preparePost(entry, new Set()), {
    code: 'ABC123',
    title: 'பெயர் <Box>',
    url: 'https://www.instagram.com/reel/ABC123/',
    published: '2026-11-29T00:00:00.000Z',
  });
  assert.equal(preparePost({ ...entry, caption: 'Announcement (#SKIPSITE)' }, new Set()), null);
  assert.equal(preparePost(entry, new Set(['ABC123'])), null);
  assert.throws(() => preparePost({ ...entry, permalink: 'https://other.test/p/ABC123/' }, new Set()));
  assert.throws(() => preparePost({ ...entry, cover: 'https://other.test/image.jpg' }, new Set()));
  assert.throws(() => preparePost({ ...entry, published: 'Yesterday' }, new Set()));
});

test('mergeCatalog is append-only, preserves curated items, and sorts null-safely by published desc then code', () => {
  const curated = {
    code: 'De_qGFGyLFH',
    title: 'Lakshmi kumkum holder',
    caption: 'Festive keepsakes',
    category: 'decor',
    src: 'assets/studio-01.jpg',
    instagramUrl: 'https://www.instagram.com/eleven.layers.3d/reel/De_qGFGyLFH/',
    published: null,
    imported: false,
    cropBias: 'bottom',
  };
  const datedCurated = {
    ...curated,
    code: 'DcEIQJ5S-2O',
    title: 'Mini temple kumkum box',
    category: 'return',
    published: '2025-01-10T00:00:00.000Z',
  };
  const duplicateCuratedAttempt = {
    ...curated,
    title: 'Should NOT overwrite curated title',
    category: 'gifts',
    caption: 'From our studio',
    imported: true,
    published: '2026-12-01T00:00:00.000Z',
  };
  const importedNew = {
    code: 'ABC123',
    title: 'பெயர் <Box>',
    caption: 'From our studio',
    category: 'gifts',
    src: 'gallery/images/ABC123.jpg',
    instagramUrl: 'https://www.instagram.com/reel/ABC123/',
    published: '2026-11-29T00:00:00.000Z',
    imported: true,
    cropBias: 'center',
  };
  const anotherNull = { ...curated, code: 'AAA000', title: 'Alpha null item', published: null };

  const merged = mergeCatalog([curated, datedCurated], [duplicateCuratedAttempt, importedNew, anotherNull]);
  assert.deepEqual(
    merged.map(item => item.code),
    ['ABC123', 'DcEIQJ5S-2O', 'AAA000', 'De_qGFGyLFH'],
  );
  const preserved = merged.find(item => item.code === 'De_qGFGyLFH');
  assert.equal(preserved.title, 'Lakshmi kumkum holder');
  assert.equal(preserved.category, 'decor');
  assert.equal(preserved.caption, 'Festive keepsakes');
  assert.equal(preserved.imported, false);
  assert.equal(compareCatalog({ code: 'A', published: null }, { code: 'B', published: '2026-01-01T00:00:00.000Z' }) > 0, true);
});

const newerEntry = {
  permalink: 'https://www.instagram.com/reel/ABC123/?igsh=example',
  published: '2026-12-30',
  caption: 'பெயர் <Box>',
  title: 'பெயர் <Box>',
  cover: '/tmp/example.jpg',
};

test('renderCatalog renders new imported entries with EL-<code> tags, escapes HTML, and stays idempotent', () => {
  const post = preparePost(newerEntry, new Set());
  const importedItem = {
    code: post.code,
    title: post.title,
    caption: 'From our studio',
    category: 'gifts',
    src: 'gallery/images/ABC123.jpg',
    instagramUrl: post.url,
    published: post.published,
    imported: true,
    cropBias: 'center',
  };

  const merged = mergeCatalog(catalog, [importedItem]);
  const result = renderCatalog(html, merged);
  const total = merged.length;

  assert.ok(result.includes(`1 of ${total}: பெயர் &lt;Box&gt;`));
  assert.ok(result.includes('EL-ABC123'));
  assert.ok(result.includes('data-imported="true"'));
  assert.ok(result.includes('data-product-code="ABC123"'));
  assert.ok(result.includes('src="gallery/images/ABC123.jpg"'));
  assert.equal(result, renderCatalog(result, merged));
});
