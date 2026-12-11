import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postCode, readCover } from './sync.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const defaultCatalog = path.join(root, 'gallery/catalog.json');

async function main([source, extra]) {
  if (extra) throw Error('Usage: node studio-tools/whatsapp-preview.mjs [review-manifest.json]');
  const target = source ? path.resolve(process.cwd(), source) : defaultCatalog;
  const entries = JSON.parse(await readFile(target, 'utf8'));
  if (!Array.isArray(entries) || !entries.length) {
    throw Error('No valid studio catalog entries found.');
  }

  const seen = new Set();
  const numbers = new Set();
  const products = [];

  for (const entry of entries) {
    const link = entry.permalink ?? entry.instagramUrl;
    if (typeof link !== 'string') throw Error('Catalog entry is missing an Instagram permalink.');
    const rawCode = postCode(link);
    if (entry.code && entry.code !== rawCode) {
      throw Error(`Mismatched catalog shortcode "${entry.code}" for ${rawCode}.`);
    }
    const code = 'EL-' + rawCode;
    if (seen.has(code)) throw Error('Repeated Instagram post in catalog source: ' + code);
    seen.add(code);

    let coverPath = entry.cover;
    if (!coverPath) {
      if (typeof entry.src !== 'string' || !/^(?:assets|gallery\/images)\/[\w.-]+\.(?:jpg|png|webp)$/.test(entry.src)) {
        throw Error('Unexpected catalog image path for ' + code + '.');
      }
      coverPath = path.join(root, entry.src);
    }
    if (typeof entry.title !== 'string' || !entry.title.trim() || !path.isAbsolute(coverPath)) {
      throw Error('Provide a title and a saved local cover for ' + code + '.');
    }
    await readCover(coverPath);

    const item = entry.item ?? products.length + 1;
    if (!Number.isSafeInteger(item) || item < 1 || numbers.has(item)) {
      throw Error('Invalid or repeated review item number.');
    }
    numbers.add(item);

    const product = {
      item,
      code,
      title: entry.title,
      cover: coverPath,
      source: 'https://www.instagram.com' + new URL(link).pathname.replace(/\/?$/, '/'),
    };
    if (entry.category) product.category = entry.category;
    products.push(product);
  }

  console.log(JSON.stringify(products, null, 2));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
