import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJSON = async file => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

export function postCode(link) {
  const url = new URL(link);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !['instagram.com','www.instagram.com'].includes(url.hostname)) throw Error('Unexpected Instagram permalink.');
  const match = url.pathname.match(/^\/(?:eleven\.layers\.3d\/)?(?:p|reel|tv)\/([\w-]+)\/?$/);
  if (!match) throw Error('Unrecognized Instagram post link.');
  return match[1];
}

function region(html,key,content) {
  const start='<!-- instagram:'+key+' -->', end='<!-- /instagram:'+key+' -->';
  const a=html.indexOf(start), b=html.indexOf(end);
  if (a<0 || b<a) throw Error('Missing gallery template region '+key);
  return html.slice(0,a+start.length)+content+html.slice(b);
}

export function render(html,posts) {
  const base=region(html,'slides','').match(/<article class="product-slide"/g)?.length;
  if (!base) throw Error('Existing studio gallery missing.');
  const total=base+posts.length;
  const slides=posts.map(({url,title,image},i)=>{
    const name=escape(title), number=String(i+1).padStart(2,'0');
    return '<article class="product-slide" data-imported aria-label="'+(i+1)+' of '+total+': '+name+'"><a class="product-photo" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer"><img src="'+escape(image)+'" alt="'+name+'" loading="lazy" draggable="false"><span class="photo-number">'+number+'</span><span class="open-photo" aria-hidden="true">↗</span></a><div class="product-caption"><span>From our studio</span><h3>'+name+'</h3></div></article>';
  });
  let i=posts.length;
  html=region(html,'slides','').replace(/<article class="product-slide" aria-label="\d+ of \d+: ([\s\S]*?)<span class="photo-number">\d+<\/span>/g,(_,content)=>{
    i++; return '<article class="product-slide" aria-label="'+i+' of '+total+': '+content+'<span class="photo-number">'+String(i).padStart(2,'0')+'</span>';
  });
  if (i!==total) throw Error('Curated slide numbering changed. Check the template.');
  html=region(html,'slides',slides.join('\n'));
  const links=posts.map(p=>'<li><a href="'+escape(p.url)+'" target="_blank" rel="noopener noreferrer"><span>'+escape(p.title)+'</span><span aria-hidden="true">↗</span></a></li>');
  html=region(html,'archive',links.length?'<section class="archive-group"><h3>Latest from Instagram</h3><ul>'+links.join('')+'</ul></section>':'');
  return html.replace(/(id="carousel-counter" aria-live="off">)01 \/ \d+/, (_,prefix)=>prefix+'01 / '+total);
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

async function main([source, flag, ...extra]) {
  if (!source || (flag && flag !== '--apply') || extra.length) {
    throw Error('Usage: node studio-tools/sync.mjs --known | <manifest.json> [--apply]');
  }
  const feed = await readJSON('gallery/feed.json');
  const original = await readFile(path.join(root, 'index.html'), 'utf8');
  const existingCodes = Array.from(original.matchAll(/instagram\.com\/(?:eleven\.layers\.3d\/)?(?:p|reel|tv)\/([\w-]+)/g), m => m[1]);
  const known = new Set([...(await readJSON('studio-tools/reviewed.json')), ...feed.posts.map(post => post.code), ...existingCodes]);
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
    post.image = 'gallery/images/' + post.code + '.' + ext;
    additions.push({ post, data });
    known.add(post.code);
  }
  if (!additions.length) {
    console.log('No new eligible posts in the manifest.');
    return;
  }

  const posts = [...feed.posts, ...additions.map(entry => entry.post)];
  posts.sort((a, b) => b.published.localeCompare(a.published) || a.code.localeCompare(b.code));
  const html = render(original, posts);
  if (flag === '--apply') {
    await mkdir(path.join(root, 'gallery/images'), { recursive: true });
    for (const { post, data } of additions) await writeFile(path.join(root, post.image), data);
    await writeFile(path.join(root, 'index.html'), html);
    await writeFile(path.join(root, 'gallery/feed.json'), JSON.stringify({ ...feed, posts }, null, 2) + '\n');
  }
  console.log(JSON.stringify({ applied: flag === '--apply', added: additions.map(entry => entry.post) }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
