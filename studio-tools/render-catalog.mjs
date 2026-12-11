import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const VALID_CATEGORIES = new Set(['gifts', 'return', 'business', 'decor']);
const VALID_CROP_BIASES = new Set(['top', 'center', 'bottom']);
const WHATSAPP_BASE = 'https://wa.me/916369211299';

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));

function region(html, startMarker, endMarker, content) {
  const a = html.indexOf(startMarker);
  const b = html.indexOf(endMarker);
  if (a < 0 || b < a) {
    throw Error(`Missing catalog template region ${startMarker} ... ${endMarker}`);
  }
  return html.slice(0, a + startMarker.length) + content + html.slice(b);
}

function validateCatalogItem(item, index) {
  if (!item || typeof item !== 'object') {
    throw Error(`Catalog entry at index ${index} must be an object.`);
  }
  if (typeof item.code !== 'string' || !/^[\w-]+$/.test(item.code)) {
    throw Error(`Catalog entry at index ${index} has an invalid shortcode.`);
  }
  if (typeof item.title !== 'string' || !item.title.trim()) {
    throw Error(`Catalog entry ${item.code} is missing a title.`);
  }
  if (typeof item.caption !== 'string' || !item.caption.trim()) {
    throw Error(`Catalog entry ${item.code} is missing a caption.`);
  }
  if (!VALID_CATEGORIES.has(item.category)) {
    throw Error(`Catalog entry ${item.code} has invalid category "${item.category}".`);
  }
  if (typeof item.src !== 'string' || !/^(?:assets|gallery\/images)\/[\w.-]+\.(?:jpg|png|webp)$/.test(item.src)) {
    throw Error(`Catalog entry ${item.code} has invalid image path "${item.src}".`);
  }
  if (typeof item.instagramUrl !== 'string' || !item.instagramUrl.startsWith('https://www.instagram.com/')) {
    throw Error(`Catalog entry ${item.code} has invalid instagramUrl.`);
  }
  const cropBias = item.cropBias ?? 'center';
  if (!VALID_CROP_BIASES.has(cropBias)) {
    throw Error(`Catalog entry ${item.code} has invalid cropBias "${cropBias}".`);
  }
  return cropBias;
}

/**
 * Render canonical catalog items into the `<!-- catalog:slides --> ... <!-- /catalog:slides -->`
 * region inside `#product-track`.
 */
export function renderCatalog(html, catalogItems) {
  if (!Array.isArray(catalogItems) || !catalogItems.length) {
    throw Error('Catalog items must be a non-empty array.');
  }
  const total = catalogItems.length;
  const slides = catalogItems.map((item, index) => {
    const cropBias = validateCatalogItem(item, index);
    const number = String(index + 1).padStart(2, '0');
    const codeTag = `EL-${item.code}`;
    const message = [
      `Hi Eleven Layers! I’m interested in ${item.title} (${codeTag}).`,
      'Could you share available sizes, colours, and pricing?',
      '',
      item.instagramUrl,
    ].join('\n');
    const waHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    const importedAttr = item.imported === true ? ' data-imported="true"' : '';
    const titleEsc = escapeHtml(item.title);
    const captionEsc = escapeHtml(item.caption);
    const codeEsc = escapeHtml(item.code);
    const codeTagEsc = escapeHtml(codeTag);

    return (
      `<article class="product-slide"${importedAttr} data-category="${escapeHtml(item.category)}" data-crop-bias="${escapeHtml(cropBias)}" data-product-code="${codeEsc}" aria-label="${index + 1} of ${total}: ${titleEsc}">` +
      `<div class="product-photo" data-instagram-url="${escapeHtml(item.instagramUrl)}">` +
      `<img src="${escapeHtml(item.src)}" alt="${titleEsc}" loading="lazy" draggable="false">` +
      `<span class="photo-number">${number}</span>` +
      `</div>` +
      `<div class="product-caption">` +
      `<div class="product-meta"><span>${captionEsc}</span><span class="product-code">${codeTagEsc}</span></div>` +
      `<h3>${titleEsc}</h3>` +
      `<a class="product-enquiry" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" aria-label="Ask on WhatsApp about ${titleEsc} (${codeTagEsc})">Ask on WhatsApp <span aria-hidden="true">↗</span></a>` +
      `</div>` +
      `</article>`
    );
  });

  return region(html, '<!-- catalog:slides -->', '<!-- /catalog:slides -->', '\n' + slides.join('\n') + '\n');
}

async function main(args) {
  const apply = args.includes('--apply');
  const unknown = args.filter(arg => arg !== '--apply');
  if (unknown.length) {
    throw Error('Usage: node studio-tools/render-catalog.mjs [--apply]');
  }
  const catalogItems = JSON.parse(await readFile(path.join(root, 'gallery/catalog.json'), 'utf8'));
  const htmlPath = path.join(root, 'index.html');
  const original = await readFile(htmlPath, 'utf8');
  const updated = renderCatalog(original, catalogItems);
  if (apply) {
    await writeFile(htmlPath, updated);
  }
  console.log(JSON.stringify({ applied: apply, count: catalogItems.length, changed: updated !== original }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
