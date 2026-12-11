import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { renderCatalog } from './render-catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJSON = async file => JSON.parse(await readFile(path.join(root, file), 'utf8'));

export function postCode(link) {
  const url = new URL(link);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !['instagram.com', 'www.instagram.com'].includes(url.hostname)) {
    throw Error('Unexpected Instagram permalink.');
  }
  const match = url.pathname.match(/^\/(?:eleven\.layers\.3d\/)?(?:p|reel|tv)\/([\w-]+)\/?$/);
  if (!match) throw Error('Unrecognized Instagram post link.');
  return match[1];
}

export function optedOut(caption) {
  return /#skipsite(?![\p{L}\p{M}\d_])/iu.test(caption || '');
}

export function preparePost(entry, known) {
  const code = postCode(entry.permalink);
  if (known.has(code) || optedOut(entry.caption)) return null;
  if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(entry.published) || !Number.isFinite(Date.parse(entry.published))) {
    throw Error('Missing verified publication date for ' + code + '.');
  }
  const title = entry.title?.replace(/\s+/gu, ' ').trim();
  if (!title || Array.from(title).length > 84) throw Error('Supply a verified title of up to 84 characters for ' + code + '.');
  if (typeof entry.cover !== 'string' || !path.isAbsolute(entry.cover)) throw Error('Supply an absolute path to a local cover image for ' + code + '.');
  return {
    code,
    title,
    url: 'https://www.instagram.com' + new URL(entry.permalink).pathname.replace(/\/?$/, '/'),
    published: new Date(entry.published).toISOString(),
  };
}

export async function readCover(file) {
  const data = await readFile(file);
  if (!data.length || data.length > 12 * 1024 * 1024) throw Error('Use a cover image smaller than 12 MB.');
  if (data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return { data, ext: 'jpg' };
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return { data, ext: 'png' };
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return { data, ext: 'webp' };
  throw Error('Use a JPEG, PNG or WebP cover image.');
}

export function compareCatalog(a, b) {
  return (b.published || '').localeCompare(a.published || '') || a.code.localeCompare(b.code);
}

export function mergeCatalog(existingCatalog, newItems) {
  const byCode = new Map();
  for (const item of existingCatalog) {
    byCode.set(item.code, item);
  }
  for (const item of newItems) {
    if (!byCode.has(item.code)) {
      byCode.set(item.code, item);
    }
  }
  return [...byCode.values()].sort(compareCatalog);
}

async function main([source, flag, ...extra]) {
  if (!source || (flag && flag !== '--apply') || extra.length) {
    throw Error('Usage: node studio-tools/sync.mjs --known | <manifest.json> [--apply]');
  }
  const catalog = await readJSON('gallery/catalog.json');
  const reviewed = await readJSON('studio-tools/reviewed.json');
  const known = new Set([...reviewed, ...catalog.map(item => item.code)]);
  if (source === '--known' && !flag) {
    console.log([...known].sort().join('\n'));
    return;
  }

  const entries = JSON.parse(await readFile(source, 'utf8'));
  if (!Array.isArray(entries)) throw Error('Expected an array of verified Instagram posts.');
  const additions = [];
  for (const entry of entries) {
    const post = preparePost(entry, known);
    if (!post) continue;
    const { data, ext } = await readCover(entry.cover);
    const src = 'gallery/images/' + post.code + '.' + ext;
    const catalogItem = {
      code: post.code,
      title: post.title,
      caption: 'From our studio',
      category: 'gifts',
      src,
      instagramUrl: post.url,
      published: post.published,
      imported: true,
      cropBias: 'center',
    };
    additions.push({ catalogItem, data });
    known.add(post.code);
  }
  if (!additions.length) {
    console.log('No new eligible posts in the manifest.');
    return;
  }

  const mergedCatalog = mergeCatalog(catalog, additions.map(entry => entry.catalogItem));
  const originalHtml = await readFile(path.join(root, 'index.html'), 'utf8');
  if (flag === '--apply') {
    const updatedHtml = renderCatalog(originalHtml, mergedCatalog);
    await mkdir(path.join(root, 'gallery/images'), { recursive: true });
    for (const { catalogItem, data } of additions) {
      await writeFile(path.join(root, catalogItem.src), data);
    }
    await writeFile(path.join(root, 'index.html'), updatedHtml);
    await writeFile(path.join(root, 'gallery/catalog.json'), JSON.stringify(mergedCatalog, null, 2) + '\n');
  } else if (originalHtml.includes('<!-- catalog:slides -->')) {
    renderCatalog(originalHtml, mergedCatalog);
  }
  console.log(JSON.stringify({ applied: flag === '--apply', added: additions.map(entry => entry.catalogItem) }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
