import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postCode, readCover } from './sync.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entities = new Map([['amp','&'],['lt','<'],['gt','>'],['quot','"'],['apos',"'"],['#39',"'"]]);
const decode = (value = '') => value.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, key) => entities.get(key));

function field(html, pattern, name) {
  const value = html.match(pattern)?.[1];
  if (!value) throw Error('Studio gallery card is missing ' + name + '.');
  return decode(value).trim();
}

function galleryEntries(html) {
  return [...html.matchAll(/<article class="product-slide"[^>]*>([\s\S]*?)<\/article>/g)].map(([, card]) => {
    const cover = field(card, /<img src="([^"]+)"/, 'cover');
    if (!/^(?:assets|gallery\/images)\/[\w.-]+\.(?:jpg|png|webp)$/.test(cover)) throw Error('Unexpected gallery image path.');
    return {
      title: field(card, /<h3>([^<]+)<\/h3>/, 'title'),
      permalink: field(card, /<a [^>]*?href="([^"]+)"/, 'Instagram link'),
      cover: path.join(root, cover),
    };
  });
}

async function main([source, extra]) {
  if (extra) throw Error('Usage: node studio-tools/whatsapp-preview.mjs [review-manifest.json]');
  const entries = source
    ? JSON.parse(await readFile(source, 'utf8'))
    : galleryEntries(await readFile(path.join(root, 'index.html'), 'utf8'));
  if (!Array.isArray(entries) || (!source && !entries.length)) throw Error('No valid studio gallery found.');
  const seen = new Set();
  const numbers = new Set();
  const products = [];
  for (const entry of entries) {
    const code = 'EL-' + postCode(entry.permalink);
    if (seen.has(code)) throw Error('Repeated Instagram post in catalog source: ' + code);
    seen.add(code);
    if (typeof entry.title !== 'string' || !entry.title.trim() || !path.isAbsolute(entry.cover)) throw Error('Provide a title and a saved local cover for ' + code + '.');
    await readCover(entry.cover);
    const item = entry.item ?? products.length + 1;
    if (!Number.isSafeInteger(item) || item < 1 || numbers.has(item)) throw Error('Invalid or repeated review item number.');
    numbers.add(item);
    products.push({
      item,
      code,
      title: entry.title,
      cover: entry.cover,
      source: 'https://www.instagram.com' + new URL(entry.permalink).pathname.replace(/\/?$/, '/'),
    });
  }
  console.log(JSON.stringify(products, null, 2));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
