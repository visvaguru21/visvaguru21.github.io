import { mkdir, cp, readFile, rm, writeFile } from 'node:fs/promises';

const DEFAULT_BASE_URL = 'https://visvaguru21.github.io';
const PUBLIC_ENTRIES = ['index.html', 'assets', 'gallery', 'idea-studio', 'styles'];
const HEADERS_FILE = [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  X-Frame-Options: DENY',
  "  Content-Security-Policy: default-src 'self'; script-src 'self' https://gc.zgo.at; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://*.goatcounter.com; connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  '',
  '/assets/parallax/*',
  '  Cache-Control: public, max-age=86400, must-revalidate',
  '',
].join('\n');

function parseArgs(argv) {
  let cliBaseUrl = '';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--base-url') {
      if (i + 1 >= argv.length) throw Error('Missing value for --base-url.');
      cliBaseUrl = argv[++i];
    } else if (arg.startsWith('--base-url=')) {
      cliBaseUrl = arg.slice('--base-url='.length);
    } else {
      throw Error('Usage: node studio-tools/package.mjs [--base-url <url>]');
    }
  }
  const rawBaseUrl = (cliBaseUrl || process.env.SITE_BASE_URL || DEFAULT_BASE_URL).trim();
  const parsed = new URL(rawBaseUrl);
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.search || parsed.hash) {
    throw Error('SITE_BASE_URL / --base-url must be a clean http(s) origin URL without query or hash.');
  }
  return (parsed.origin + parsed.pathname).replace(/\/+$/, '');
}

function rewriteSiteBaseUrl(html, baseUrl) {
  return html
    .replace(/<link\b[^>]*>/gi, tag =>
      /\brel="canonical"/i.test(tag) ? tag.replaceAll(DEFAULT_BASE_URL, baseUrl) : tag
    )
    .replace(/<meta\b[^>]*>/gi, tag =>
      /\b(?:property="og:(?:url|image)"|name="twitter:image")/i.test(tag)
        ? tag.replaceAll(DEFAULT_BASE_URL, baseUrl)
        : tag
    )
    .replace(
      /(<script\b[^>]*\btype="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi,
      (_, open, jsonText, close) => open + jsonText.replaceAll(DEFAULT_BASE_URL, baseUrl) + close
    );
}

const code = process.env.GOATCOUNTER_CODE?.trim() || '';
if (code && !/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(code)) {
  throw Error('GOATCOUNTER_CODE must be the site code only.');
}

const baseUrl = parseArgs(process.argv.slice(2));

await rm('_site', { recursive: true, force: true });
await mkdir('_site', { recursive: true });
for (const file of PUBLIC_ENTRIES) {
  await cp(file, '_site/' + file, { recursive: true });
}
await writeFile('_site/_headers', HEADERS_FILE);

for (const file of ['_site/index.html', '_site/idea-studio/index.html']) {
  let html = await readFile(file, 'utf8');
  html = rewriteSiteBaseUrl(html, baseUrl);
  if (code) {
    if (file === '_site/index.html') {
      html = html
        .replace(/class="contact-tile (wa|ig|mail|phone)"/g, (tag, key) => {
          const channel = { wa: 'WhatsApp', ig: 'Instagram', mail: 'Email', phone: 'Phone' }[key];
          return (
            tag +
            ' data-goatcounter-click="contact-' +
            channel.toLowerCase() +
            '" data-goatcounter-title="' +
            channel +
            ' contact tap"'
          );
        })
        .replace(
          /class="button" href="https:\/\/wa\.me\/916369211299"/g,
          'class="button" data-goatcounter-click="hero-whatsapp" data-goatcounter-title="Hero WhatsApp tap" href="https://wa.me/916369211299"',
        )
        .replace(
          /class="product-enquiry"/g,
          'class="product-enquiry" data-goatcounter-click="catalog-whatsapp" data-goatcounter-title="Catalog card WhatsApp tap"',
        )
        .replace(
          /class="text-link catalogue-link"/g,
          'class="text-link catalogue-link" data-goatcounter-click="whatsapp-catalogue" data-goatcounter-title="WhatsApp catalogue tap"',
        );
    } else {
      html = html.replace(/data-chat="(whatsapp|instagram)"/g, (attr, channel) => {
        return attr + ' data-goatcounter-click="studio-' + channel + '"';
      });
    }
    html = html.replace(
      '</head>',
      '<script async data-goatcounter="https://' + code + '.goatcounter.com/count" src="https://gc.zgo.at/count.js"></script></head>'
    );
  }
  await writeFile(file, html);
}
