import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const graph = 'https://graph.instagram.com';
const version = 'v27.0';
const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}';
const readJSON = async file => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

export function postCode(link) {
  const url = new URL(link);
  if (url.protocol !== 'https:' || !['instagram.com','www.instagram.com'].includes(url.hostname)) throw Error('Unexpected Instagram permalink.');
  const match = url.pathname.match(/^\/(?:eleven\.layers\.3d\/)?(?:p|reel|tv)\/([\w-]+)\/?$/);
  if (!match) throw Error('Unrecognized Instagram post link.');
  return match[1];
}

export function candidate(post, known) {
  const code = postCode(post.permalink);
  const caption = post.caption || '';
  if (known.has(code) || /#skipsite(?![\p{L}\p{M}\d_])/iu.test(caption)) return null;
  if (!['IMAGE','VIDEO','CAROUSEL_ALBUM'].includes(post.media_type)) return null;
  const cover = post.media_type === 'CAROUSEL_ALBUM' ? post.children?.data?.[0] : post;
  const url = cover?.media_type === 'VIDEO' ? cover.thumbnail_url : cover?.media_url;
  if (!url || !Number.isFinite(Date.parse(post.timestamp))) throw Error('Missing cover or publication date for ' + code + '. The next update can retry it.');
  const firstLine = caption.split(/\r?\n/).map(line => line.replace(/(?:^|\s)#[\p{L}\p{M}\d_]+/gu,' ').trim()).find(Boolean);
  const chars = Array.from(firstLine || 'Studio creation');
  const title = chars.length > 84 ? chars.slice(0,81).join('').trimEnd()+'…' : chars.join('');
  return {code, title, url:post.permalink, published:new Date(post.timestamp).toISOString(), cover:url};
}

async function graphGet(endpoint, params, token) {
  const url = new URL(version+'/'+endpoint,graph+'/');
  url.search = new URLSearchParams(params);
  const res = await fetch(url,{headers:{Authorization:'Bearer '+token}, redirect:'error', signal:AbortSignal.timeout(30000)});
  if (!res.ok) throw Error('Instagram returned HTTP '+res.status+'. Check the connection, permissions and token expiry, then retry.');
  return res.json();
}

export async function scan(get, known) {
  const owner = await get('me',{fields:'id,username'});
  if (owner.username?.toLowerCase() !== 'eleven.layers.3d' || !/^\d+$/.test(owner.id)) throw Error('Connect the @eleven.layers.3d professional account.');
  const posts=[], cursors=new Set();
  let after;
  do {
    const page = await get(owner.id+'/media',{fields,limit:'50',...(after?{after}:{})});
    if (!Array.isArray(page.data)) throw Error('Instagram returned an incomplete feed.');
    for (const item of page.data) {
      const row = candidate(item,known);
      if (row) { posts.push(row); known.add(row.code); }
    }
    if (!page.paging?.next) break;
    after=page.paging.cursors?.after;
    if (!after || cursors.has(after)) throw Error('Instagram pagination stalled. Retry the update.');
    cursors.add(after);
  } while (after);
  return posts;
}

async function coverImage(source) {
  const url=new URL(source);
  if (url.protocol!=='https:' || !/(^|\.)(cdninstagram\.com|fbcdn\.net|instagram\.com)$/.test(url.hostname)) throw Error('Unrecognized Instagram image host.');
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000)});
  if (!res.ok) throw Error('Instagram cover download failed. Retry the update.');
  const chunks=[]; let bytes=0;
  for await (const chunk of res.body) {
    bytes+=chunk.length;
    if (bytes>12*1024*1024) throw Error('Instagram cover exceeds 12 MB.');
    chunks.push(chunk);
  }
  const data=Buffer.concat(chunks);
  let ext;
  if (data.subarray(0,3).equals(Buffer.from([255,216,255]))) ext='jpg';
  else if (data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) ext='png';
  else if (data.toString('ascii',0,4)==='RIFF' && data.toString('ascii',8,12)==='WEBP') ext='webp';
  else throw Error('The Instagram cover was not a supported image.');
  return {data,ext};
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

async function main() {
  const token=process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) throw Error('Add the INSTAGRAM_ACCESS_TOKEN repository secret to connect @eleven.layers.3d.');
  const feed=await readJSON('gallery/feed.json');
  const known=new Set([...(await readJSON('studio-tools/reviewed.json')), ...feed.posts.map(p=>p.code)]);
  const fresh=await scan((ep,params)=>graphGet(ep,params,token),known);
  if (fresh.length) {
    await mkdir(path.join(root,'gallery/images'),{recursive:true});
    for (const {cover,...post} of fresh) {
      const {data,ext}=await coverImage(cover);
      post.image='gallery/images/'+post.code+'.'+ext;
      await writeFile(path.join(root,post.image),data);
      feed.posts.push(post);
    }
    feed.posts.sort((a,b)=>b.published.localeCompare(a.published)||a.code.localeCompare(b.code));
    const html=render(await readFile(path.join(root,'index.html'),'utf8'),feed.posts);
    await writeFile(path.join(root,'index.html'),html);
    await writeFile(path.join(root,'gallery/feed.json'),JSON.stringify(feed,null,2)+'\n');
  }
  const summary=fresh.length ? 'Prepared '+fresh.length+' new Instagram post(s) for the studio card.' : 'Gallery is up to date. No new eligible posts.';
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY,summary+'\n',{flag:'a'});
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(e=>{ console.error(e.message);process.exitCode=1; });
