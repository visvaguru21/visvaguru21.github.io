import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyCard } from './review.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const link = code => 'https://www.instagram.com/p/' + code + '/';
const asset = number => path.join(root, 'assets', 'studio-0' + number + '.jpg');

test('review numbers survive edits and independent invocations, and pending posts carry forward', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'studio-review-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp(path.join(root, 'studio-tools'), path.join(directory, 'studio-tools'), { recursive: true });
  const scanFile = path.join(directory, 'scan.json');
  const manifestFile = path.join(directory, 'manifest.json');
  const run = (...args) => JSON.parse(execFileSync(process.execPath, ['studio-tools/review.mjs', ...args],
    { cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  const kumkum = {
    permalink: link('TestFirst'), title: 'Kumkum box', caption: 'Kumkum box', published: '2026-11-20',
    photos: [{ number: 1, path: asset(1) }, { number: 3, path: asset(3) }],
  };
  const second = { ...kumkum, permalink: link('TestSecond'), title: 'Miniature', published: '2026-11-19' };
  await writeFile(scanFile, JSON.stringify({
    newest: '2026-11-20', complete: true,
    posts: [kumkum, second, { permalink: link('TestPending'), pending: 'Caption unavailable' },
      { permalink: link('TestSkipsite'), caption: 'Announcement (#skipsite)' }],
  }));
  const original = run('open', scanFile);
  const id = original.review.id;
  assert.equal(original.coveredThrough, '2026-11-20');
  assert.deepEqual(original.review.items.map(post => post.code), ['TestFirst', 'TestSecond']);
  assert.equal(original.history.find(post => post.code === 'TestSkipsite').status, 'skipsite');
  assert.equal(original.pending[0].code, 'TestPending');
  assert.throws(() => run('open', scanFile));
  assert.throws(() => run('skip', 'expired-review', '2'));
  assert.throws(() => run('cover', id, '1', '2'));
  run('skip', id, '2');
  run('cover', id, '1', '3');
  assert.equal(run('status').review.items[1].status, 'skipped');
  assert.equal(run('manifest', id, manifestFile).eligible, 1);
  const [picked] = JSON.parse(await readFile(manifestFile, 'utf8'));
  assert.equal(picked.permalink, kumkum.permalink);
  assert.deepEqual(await readFile(picked.cover), await readFile(asset(3)));

  await writeFile(scanFile, JSON.stringify({
    newest: '2026-11-21', complete: false, posts: [kumkum, second],
  }));
  const refreshed = run('open', scanFile, '--replace');
  assert.equal(refreshed.review.items[0].selectedPhoto, 3);
  assert.deepEqual(refreshed.review.items.map(post => post.code), ['TestFirst']);
  assert.equal(refreshed.coveredThrough, '2026-11-20');
  assert.equal(refreshed.pending[0].code, 'TestPending');
});

test('live verification checks the actual card, Instagram destination and selected image bytes', async () => {
  const bytes = await readFile(asset(3));
  const post = {
    code: 'TestFirst', title: 'Kumkum box', permalink: link('TestFirst'), selectedPhoto: 3,
    photos: [{ number: 3, digest: createHash('sha256').update(bytes).digest('hex') }],
  };
  const live = { title: post.title, url: post.permalink, image: 'gallery/images/TestFirst.jpg' };
  const homepage = '<article class="product-slide" data-imported aria-label="1 of 32"><a href="' +
    live.url + '"><img src="' + live.image + '"></a></article>';
  await verifyCard(post, live, homepage, async () => bytes);
  await assert.rejects(verifyCard(post, live, homepage, async () => readFile(asset(1))), /selected photo/);
  await assert.rejects(verifyCard(post, live, homepage.replace(post.permalink, link('Wrong')), async () => bytes), /destination/);
});
