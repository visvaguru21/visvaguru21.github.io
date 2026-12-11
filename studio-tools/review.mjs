import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optedOut, postCode, preparePost, readCover } from './sync.mjs';

const stateDirectory = fileURLToPath(new URL('../.studio-review/', import.meta.url));
const stateFile = path.join(stateDirectory, 'state.json');
const rawSite = (process.env.SITE_BASE_URL || 'https://visvaguru21.github.io').trim();
const parsedSite = new URL(rawSite);
const site = (parsedSite.origin + parsedSite.pathname).replace(/\/?$/, '/');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const integer = value => Number.isSafeInteger(value) && value > 0;
const editableStatuses = new Set(['ready', 'skipped']);
const json = async file => JSON.parse(await readFile(file, 'utf8'));

async function save(state) {
  await mkdir(stateDirectory, { recursive: true, mode: 0o700 });
  const next = path.join(stateDirectory, randomUUID() + '.json');
  await writeFile(next, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
  await rename(next, stateFile);
}

async function storePhoto(file) {
  if (typeof file !== 'string' || !path.isAbsolute(file)) throw Error('Provide an absolute local photo path.');
  const { data, ext } = await readCover(file);
  const digest = hash(data);
  const folder = path.join(stateDirectory, 'photos');
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const cached = path.join(folder, digest + '.' + ext);
  await writeFile(cached, data, { mode: 0o600 });
  return { file: cached, digest };
}

function display(state, posts) {
  return {
    coveredThrough: state.coveredThrough,
    review: state.review && {
      id: state.review.id,
      open: state.review.open,
      awaitingVerification: state.review.awaitingVerification ?? [],
      items: state.review.codes.map((code, index) => ({ item: index + 1, ...posts.get(code) })),
    },
    pending: [...posts.values()].filter(post => post.status === 'pending'),
    history: [...posts.values()].filter(post => post.status !== 'pending').map(
      ({ code, permalink, title, status, verifiedAt }) => ({ code, permalink, title, status, verifiedAt }),
    ),
  };
}

async function openReview(state, posts, scan) {
  if (!Array.isArray(scan.posts) || typeof scan.complete !== 'boolean') throw Error('Provide a scan with posts and a complete flag.');
  const through = scan.newest;
  if (scan.complete && (typeof through !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(through) ||
      !Number.isFinite(Date.parse(through)) || new Date(through).toISOString().slice(0, 10) !== through)) {
    throw Error('A complete scan requires the verified newest post date.');
  }
  const seen = new Set();
  for (const entry of scan.posts) {
    const code = postCode(entry.permalink);
    if (seen.has(code)) throw Error('Duplicate shortcode in scan: ' + code);
    seen.add(code);
    const existing = posts.get(code);
    if (existing?.status === 'published' || existing?.status === 'skipped') continue;
    const permalink = 'https://www.instagram.com' + new URL(entry.permalink).pathname.replace(/\/?$/, '/');
    if (optedOut(entry.caption)) {
      posts.set(code, { code, permalink, status: 'skipsite' });
      continue;
    }
    if (typeof entry.pending === 'string' && entry.pending.trim()) {
      posts.set(code, { code, permalink, status: 'pending', reason: entry.pending.trim() });
      continue;
    }
    if (typeof entry.caption !== 'string' || !Array.isArray(entry.photos) || !entry.photos.length) {
      throw Error('Provide the verified caption and photos, or a pending reason, for ' + code + '.');
    }
    const photos = [];
    for (const photo of entry.photos) {
      if (!integer(photo.number) || photos.some(saved => saved.number === photo.number)) throw Error('Use unique positive photo numbers.');
      photos.push({ number: photo.number, ...await storePhoto(photo.path) });
    }
    const post = preparePost({ ...entry, cover: photos[0].file }, new Set());
    const selectedPhoto = photos.some(photo => photo.number === existing?.selectedPhoto) ? existing.selectedPhoto : photos[0].number;
    posts.set(code, { code, permalink, title: post.title, published: post.published, status: 'ready', photos, selectedPhoto });
  }
  if (scan.complete && (!state.coveredThrough || through > state.coveredThrough)) state.coveredThrough = through;
  const ready = [...posts.values()].filter(post => post.status === 'ready');
  ready.sort((a, b) => b.published.localeCompare(a.published) || a.code.localeCompare(b.code));
  state.review = { id: randomUUID(), open: true, codes: ready.map(post => post.code) };
}

function selectedCover(post) {
  return post.photos.find(photo => photo.number === post.selectedPhoto);
}

async function liveResponse(endpoint) {
  const url = new URL(endpoint, site);
  url.searchParams.set('studio_review', randomUUID());
  const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error(endpoint + ' returned HTTP ' + response.status);
  return response;
}

/**
 * Verify that a published review item matches the live `gallery/catalog.json` entry,
 * appears on the homepage with `data-imported`, `data-instagram-url`, and `src`,
 * and serves cover bytes matching the selected photo's SHA-256 digest.
 */
export async function verifyCard(post, liveItem, homepage, download) {
  if (!liveItem || liveItem.code !== post.code || liveItem.title !== post.title ||
      liveItem.instagramUrl !== post.permalink || postCode(liveItem.instagramUrl) !== post.code ||
      liveItem.imported !== true || !/^gallery\/images\/[\w-]+\.(?:jpg|png|webp)$/.test(liveItem.src)) {
    throw Error('The live gallery entry does not match the review.');
  }
  const rendered = [...homepage.matchAll(/<article class="product-slide"[^>]*\bdata-imported(?:="true")?\b[^>]*>[\s\S]*?<\/article>/g)];
  if (!rendered.some(([card]) => card.includes('data-instagram-url="' + post.permalink + '"') && card.includes('src="' + liveItem.src + '"'))) {
    throw Error('The card or its Instagram destination is missing from the live homepage.');
  }
  const bytes = await download(liveItem.src);
  if (hash(bytes) !== selectedCover(post).digest) throw Error('The live cover does not match the selected photo.');
}

async function verifyReview(state, posts) {
  const active = state.review.codes.map(code => posts.get(code)).filter(post => post.status === 'ready');
  if (!active.length) {
    state.review.open = false;
    state.review.awaitingVerification = [];
    return { verified: [], awaiting: [] };
  }
  const [catalogResponse, homeResponse] = await Promise.all([liveResponse('gallery/catalog.json'), liveResponse('')]);
  const [catalog, homepage] = await Promise.all([catalogResponse.json(), homeResponse.text()]);
  if (!Array.isArray(catalog)) throw Error('Live gallery/catalog.json must be an array.');
  const liveByCode = new Map(catalog.map(item => [item.code, item]));
  const results = { verified: [], awaiting: [] };
  for (const post of active) {
    try {
      await verifyCard(post, liveByCode.get(post.code), homepage,
        async file => Buffer.from(await (await liveResponse(file)).arrayBuffer()));
      post.status = 'published';
      post.verifiedAt = new Date().toISOString();
      results.verified.push(post.code);
    } catch (error) {
      results.awaiting.push({ code: post.code, reason: error.message });
    }
  }
  state.review.awaitingVerification = results.awaiting;
  state.review.open = results.awaiting.length > 0;
  return results;
}

function activeReview(state, id) {
  if (!state.review?.open || id !== state.review.id) throw Error('This review is closed or has been replaced. Show the current review first.');
  return state.review;
}

async function main([command = 'status', first, second, third, fourth]) {
  let state;
  try {
    state = await json(stateFile);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    state = { coveredThrough: null, review: null, posts: {} };
  }
  const posts = new Map(Object.entries(state.posts));
  if (command === 'status') return display(state, posts);

  let result;
  if (command === 'open') {
    if (state.review?.open && state.review.codes.some(code => posts.get(code).status === 'ready') && second !== '--replace') {
      throw Error('A review is already open. Use status to resume or use --replace if the user requested a fresh review.');
    }
    await openReview(state, posts, await json(first));
  } else if (command === 'retry') {
    const code = postCode(first);
    const post = posts.get(code);
    if (!['skipsite', 'skipped', 'pending'].includes(post?.status)) throw Error('Choose an unpublished post from the review history.');
    post.status = 'pending';
    post.reason = 'Requested another review.';
  } else {
    const review = activeReview(state, first);
    if (command === 'manifest') {
      const manifest = [];
      for (const [index, code] of review.codes.entries()) {
        const post = posts.get(code);
        if (post.status === 'ready') {
          manifest.push({
            item: index + 1, permalink: post.permalink, title: post.title,
            published: post.published, cover: selectedCover(post).file,
          });
        }
      }
      await writeFile(second, JSON.stringify(manifest, null, 2) + '\n', { mode: 0o600 });
      return { eligible: manifest.length };
    }
    if (command === 'verify') {
      result = await verifyReview(state, posts);
    } else if (command === 'skip' || command === 'cover' || command === 'include') {
      const item = Number(second);
      const post = posts.get(review.codes[item - 1]);
      if (!integer(item) || !post || !editableStatuses.has(post.status)) {
        throw Error('Choose an unpublished numbered item from this review.');
      }
      if (command === 'cover') {
        const number = Number(third);
        if (!integer(number)) throw Error('Use the actual positive photo number from the Instagram album.');
        if (fourth) {
          const existingPhoto = post.photos.find(photo => photo.number === number);
          const photo = { number, ...await storePhoto(fourth) };
          if (existingPhoto && existingPhoto.digest !== photo.digest) throw Error('That photo number is already verified. Use the saved photo.');
          if (!existingPhoto) post.photos.push(photo);
        }
        if (!post.photos.some(photo => photo.number === number)) throw Error('Verify and save that photo from the same post first.');
        post.selectedPhoto = number;
      } else {
        post.status = command === 'skip' ? 'skipped' : 'ready';
      }
    } else {
      throw Error('Use status, open, skip, include, cover, retry, manifest or verify.');
    }
  }
  state.posts = Object.fromEntries(posts);
  await save(state);
  return result ?? display(state, posts);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(result => console.log(JSON.stringify(result, null, 2))).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
