import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {candidate,render,scan,postCode} from './sync.mjs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const item={permalink:'https://www.instagram.com/reel/ABC123/',timestamp:'2026-11-29T17:00:00Z',media_type:'VIDEO',thumbnail_url:'cover',caption:'பெயர் <Box>\n#studio'};
test('caption, album and reel covers; opt out and de-duplication',()=>{
  assert.equal(candidate(item,new Set()).title,'பெயர் <Box>');
  assert.equal(candidate({...item,media_type:'CAROUSEL_ALBUM',children:{data:[item]}},new Set()).cover,'cover');
  assert.equal(candidate({...item,caption:'Announcement\n#SKIPSITE'},new Set()),null);
  assert.equal(candidate(item,new Set(['ABC123'])),null);
  assert.throws(()=>postCode('https://other.test/p/ABC123/'));
});
test('paged feed, duplicate results and wrong account',async()=>{
  const get=async (ep,p)=> ep==='me'?{username:'eleven.layers.3d',id:'123'}:p.after?{data:[item]}:{data:[item],paging:{next:'opaque',cursors:{after:'b'}}};
  assert.equal((await scan(get,new Set())).length,1);
  await assert.rejects(scan(async()=>({username:'another',id:'123'}),new Set()));
  await assert.rejects(scan(async(ep,p)=>ep==='me'?get(ep,p):{data:[],paging:{next:'more',cursors:{after:'same'}}},new Set()));
});
test('new entries lead carousel and archive, keep curated choices and numbering, render idempotently',()=>{
  const p={...candidate(item,new Set()), image:'gallery/images/ABC123.jpg'};
  const base=(render(html,[]).match(/<article class="product-slide"/g)||[]).length;
  const result=render(html,[p]);
  assert.ok(result.includes('01 / '+(base+1)));
  assert.ok(result.includes('1 of '+(base+1)+': பெயர் &lt;Box&gt;'));
  assert.ok(result.includes('2 of '+(base+1)+': Lakshmi'));
  assert.ok(result.includes('.product-slide:not([data-imported])'));
  assert.ok(result.includes('<h3>Latest from Instagram</h3>'));
  assert.equal(result,render(result,[p]));
});
