import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import http from 'node:http';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { verifyCard } from './review.mjs';

const execFileAsync = promisify(execFile);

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

test('verifyCard checks gallery/catalog.json entry, homepage card with data-instagram-url, and selected image bytes', async () => {
  const bytes = await readFile(asset(3));
  const post = {
    code: 'TestFirst', title: 'Kumkum box', permalink: link('TestFirst'), selectedPhoto: 3,
    photos: [{ number: 3, digest: createHash('sha256').update(bytes).digest('hex') }],
  };
  const live = {
    code: post.code,
    title: post.title,
    instagramUrl: post.permalink,
    imported: true,
    src: 'gallery/images/TestFirst.jpg',
  };
  const homepage =
    `<article class="product-slide" data-imported="true" data-category="gifts" data-crop-bias="center" data-product-code="${post.code}">` +
    `<div class="product-photo" data-instagram-url="${live.instagramUrl}">` +
    `<img src="${live.src}" alt="${live.title}">` +
    `</div></article>`;

  await verifyCard(post, live, homepage, async () => bytes);
  await assert.rejects(verifyCard(post, live, homepage, async () => readFile(asset(1))), /selected photo/);
  await assert.rejects(verifyCard(post, { ...live, imported: false }, homepage, async () => bytes), /does not match/);
  await assert.rejects(verifyCard(post, live, homepage.replace(post.permalink, link('Wrong')), async () => bytes), /missing from the live homepage/);
});

test('review verify honors SITE_BASE_URL against a live catalog.json and homepage endpoint', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'studio-review-live-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp(path.join(root, 'studio-tools'), path.join(directory, 'studio-tools'), { recursive: true });

  const bytes = await readFile(asset(2));
  const permalink = link('LiveCheck1');
  const title = 'Live verified sculpture';
  const src = 'gallery/images/LiveCheck1.jpg';
  const homepageHtml =
    `<article class="product-slide" data-imported="true" data-product-code="LiveCheck1">` +
    `<div class="product-photo" data-instagram-url="${permalink}"><img src="${src}" alt="${title}"></div></article>`;
  const catalogJson = JSON.stringify([
    { code: 'LiveCheck1', title, caption: 'From our studio', category: 'gifts', src, instagramUrl: permalink, published: '2026-12-01T00:00:00.000Z', imported: true, cropBias: 'center' },
  ]);

  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(homepageHtml);
    } else if (pathname === '/gallery/catalog.json') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(catalogJson);
    } else if (pathname === '/' + src) {
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      res.end(bytes);
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const { port } = server.address();

  const scanFile = path.join(directory, 'scan.json');
  await writeFile(scanFile, JSON.stringify({
    newest: '2026-12-01',
    complete: true,
    posts: [{ permalink, title, caption: title, published: '2026-12-01', photos: [{ number: 1, path: asset(2) }] }],
  }));

  const env = { ...process.env, SITE_BASE_URL: `http://127.0.0.1:${port}` };
  const { stdout: openOut } = await execFileAsync(process.execPath, ['studio-tools/review.mjs', 'open', scanFile], { cwd: directory, env, encoding: 'utf8' });
  const opened = JSON.parse(openOut);
  const { stdout: verifyOut } = await execFileAsync(process.execPath, ['studio-tools/review.mjs', 'verify', opened.review.id], { cwd: directory, env, encoding: 'utf8' });
  const verified = JSON.parse(verifyOut);
  assert.deepEqual(verified.verified, ['LiveCheck1']);
  assert.deepEqual(verified.awaiting, []);
});
