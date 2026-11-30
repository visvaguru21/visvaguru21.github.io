import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preparePost, render } from './sync.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const entry = {
  permalink: 'https://www.instagram.com/reel/ABC123/?igsh=example',
  published: '2026-11-29',
  caption: 'பெயர் <Box>',
  title: 'பெயர் <Box>',
  cover: '/tmp/example.jpg',
};

test('normalizes verified metadata, skips duplicates and honors #skipsite', () => {
  assert.deepEqual(preparePost(entry, new Set()), {
    code: 'ABC123', title: 'பெயர் <Box>', url: 'https://www.instagram.com/reel/ABC123/',
    published: '2026-11-29T00:00:00.000Z',
  });
  assert.equal(preparePost({ ...entry, caption: 'Announcement (#SKIPSITE)' }, new Set()), null);
  assert.equal(preparePost(entry, new Set(['ABC123'])), null);
  assert.throws(() => preparePost({ ...entry, permalink: 'https://other.test/p/ABC123/' }, new Set()));
  assert.throws(() => preparePost({ ...entry, cover: 'https://other.test/image.jpg' }, new Set()));
  assert.throws(() => preparePost({ ...entry, published: 'Yesterday' }, new Set()));
});

test('new entries lead the carousel and archive, preserving curated choices and numbering', () => {
  const post = { ...preparePost(entry, new Set()), image: 'gallery/images/ABC123.jpg' };
  const base = (render(html, []).match(/<article class="product-slide"/g) || []).length;
  const result = render(html, [post]);
  assert.ok(result.includes('01 / ' + (base + 1)));
  assert.ok(result.includes('1 of ' + (base + 1) + ': பெயர் &lt;Box&gt;'));
  assert.ok(result.includes('2 of ' + (base + 1) + ': Lakshmi'));
  assert.ok(result.includes('.product-slide:not([data-imported])'));
  assert.ok(result.includes('<h3>Latest from Instagram</h3>'));
  assert.equal(result, render(result, [post]));
});
