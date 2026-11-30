const repo='visvaguru21/visvaguru21.github.io';
const api='https://api.github.com/repos/'+repo+'/actions/workflows/studio-card.yml';
const $=id=>document.getElementById(id);
const date=value=>new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
async function json(url) {
  const r=await fetch(url,{cache:'no-store'});
  if(!r.ok) throw Error('Unavailable');
  return r.json();
}
async function configuration() {
  try {
    const c=await json('config.json');
    const valid=c.analytics && /^https:\/\/[a-z0-9-]+\.goatcounter\.com$/.test(c.analytics);
    $('metrics').textContent=valid?'View card visits and taps on WhatsApp, Instagram, email and phone in your signed-in analytics report.':'Optional analytics is off. Connect GoatCounter in the setup guide to start measuring visits and taps on the four contact buttons.';
    if(valid){$('report').href=c.analytics;$('report').hidden=false;}
  } catch {$('metrics').textContent='Analytics configuration unavailable.'; }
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
  } catch { $('runs').textContent='Update history unavailable. Check the repository’s Actions tab for the latest run.'; }
}
async function refresh(){await Promise.all([configuration(),gallery(),runs()]);}
for (const button of document.querySelectorAll('[data-copy-prompt]')) {
  let resetFeedback;
  button.addEventListener('click', async () => {
    const prompt = $(button.dataset.copyPrompt);
    const title = prompt.previousElementSibling.textContent;
    const notice = $('notice');
    notice.textContent = '';
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      button.textContent = 'Copied';
      notice.textContent = title + ' prompt copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Copy selected text';
      notice.textContent = title + ' prompt selected. Use your device’s copy command.';
    }
    clearTimeout(resetFeedback);
    resetFeedback = setTimeout(() => { button.textContent = 'Copy prompt'; }, 3500);
  });
}
$('refresh').onclick=refresh;
refresh();
