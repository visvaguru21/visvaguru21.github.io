const repo='visvaguru21/visvaguru21.github.io';
const api='https://api.github.com/repos/'+repo+'/actions/workflows/studio-card.yml';
const $=id=>document.getElementById(id);
let key='',pending=false;
const date=value=>new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
async function json(url) {
  const r=await fetch(url,{cache:'no-store'});
  if(!r.ok) throw Error('Unavailable');
  return r.json();
}
async function configuration() {
  try {
    const c=await json('config.json');
    $('connection').textContent=c.instagramConnected?'Instagram credential configured at last publication.':'Instagram connection pending. Add the studio token to enable imports.';
    const valid=c.analytics && /^https:\/\/[a-z0-9-]+\.goatcounter\.com$/.test(c.analytics);
    $('metrics').textContent=valid?'View card visits and taps on WhatsApp, Instagram, email and phone in your signed-in analytics report.':'Optional analytics is off. Connect GoatCounter in the setup guide to start measuring visits and taps on the four contact buttons.';
    if(valid){$('report').href=c.analytics;$('report').hidden=false;}
  } catch { $('connection').textContent='Connection status unavailable.';$('metrics').textContent='Analytics configuration unavailable.'; }
}
async function gallery() {
  try {
    const res=await fetch('../',{cache:'no-store'});
    if(!res.ok) throw Error();
    // A template keeps the gallery markup inert until individual cover URLs are selected.
    const template=document.createElement('template');
    template.innerHTML=await res.text();
    const slides=[...template.content.querySelectorAll('#product-track .product-slide')];
    if(!slides.length) throw Error();
    $('count').textContent=slides.length;
    $('imports').textContent=slides.filter(s=>s.hasAttribute('data-imported')).length;
    const photos=slides.slice(0,3).map(s=>{
      const source=s.querySelector('img'), img=document.createElement('img');
      const url=new URL('../'+source.getAttribute('src'),location.href);
      if(url.origin===location.origin) img.src=url.href;
      img.alt=s.querySelector('h3').textContent;img.title=img.alt;return img;
    });
    $('previews').replaceChildren(...photos);
  } catch { $('count').textContent='—';$('imports').textContent='—';$('previews').textContent='Gallery unavailable.'; }
}
async function runs() {
  try {
    const {workflow_runs}=await json(api+'/runs?branch=main&per_page=15');
    const rows=workflow_runs.slice(0,5).map(run=>{
      const li=document.createElement('li'), a=document.createElement('a');
      a.href='https://github.com/'+repo+'/actions/runs/'+encodeURIComponent(run.id);
      a.target='_blank';a.rel='noopener';a.textContent=run.display_title+' · '+(run.conclusion||run.status).replaceAll('_',' ');
      li.append(a,document.createElement('br'),date(run.created_at));return li;
    });
    if(!rows.length) $('runs').textContent='No updates recorded yet.';
    else $('runs').replaceChildren(...rows);
  } catch { $('runs').textContent='Update history unavailable. Use Run on GitHub to check the latest run.'; }
}
async function refresh(){await Promise.all([configuration(),gallery(),runs()]);}
async function update(){
  if(pending) return;
  pending=true;$('update').disabled=true;$('notice').textContent='Requesting an update…';
  try {
    const r=await fetch(api+'/dispatches',{method:'POST',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',Accept:'application/vnd.github+json'},body:JSON.stringify({ref:'main',inputs:{sync:true}})});
    if(!r.ok) {
      if([401,403,404].includes(r.status)) {disconnect();throw Error('GitHub could not authorize this update. Check repository access and Actions write permission, or use Run on GitHub.');}
      throw Error('GitHub did not accept the update (HTTP '+r.status+'). Check Recent updates before retrying.');
    }
    $('logout').hidden=false;$('notice').textContent='GitHub accepted the update. Follow its progress under Recent updates.';
    for(const ms of [2000,12000,30000,60000]) setTimeout(refresh,ms);
  } catch(e){$('notice').textContent=e.message;}
  finally{pending=false;$('update').disabled=false;}
}
function disconnect(){key='';$('key').value='';$('logout').hidden=true;}
$('update').onclick=()=>key?update():$('signin').showModal();
$('session').onsubmit=e=>{e.preventDefault();key=$('key').value.trim();$('signin').close();$('key').value='';if(key)update();};
$('cancel').onclick=()=>$('signin').close();
$('signin').addEventListener('close',()=>{$('key').value='';});
$('logout').onclick=()=>{disconnect();$('notice').textContent='GitHub disconnected from this tab.';};
$('refresh').onclick=refresh;
window.addEventListener('pagehide',disconnect);
refresh();
