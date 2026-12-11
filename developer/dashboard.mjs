const repo = 'visvaguru21/visvaguru21.github.io';
const api = 'https://api.github.com/repos/' + repo + '/actions/workflows/studio-card.yml';
const GOATCOUNTER_BASE = 'https://elevenlayers3d.goatcounter.com';
const TOKEN_KEY = 'eleven-layers.developer.goatcounter-token.v1';

const EVENT_LABELS = {
  'hero-whatsapp': 'Hero · Ask on WhatsApp',
  'catalog-whatsapp': 'Catalog card · Ask on WhatsApp',
  'whatsapp-catalogue': 'Connect · Browse WhatsApp Catalogue',
  'contact-whatsapp': 'Connect · WhatsApp tile',
  'contact-instagram': 'Connect · Instagram tile',
  'contact-email': 'Connect · Email tile',
  'contact-phone': 'Connect · Call tile',
  'studio-whatsapp': 'Idea Studio · Continue on WhatsApp',
  'studio-instagram': 'Idea Studio · Copy & open Instagram',
};

const $ = id => document.getElementById(id);
const date = value => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

let activeRange = '7d';
let analyticsGeneration = 0;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function normalizeToken(value) {
  return String(value || '')
    .trim()
    .replace(/^bearer\s+/i, '')
    .trim();
}

async function json(url, options) {
  const r = await fetch(url, { cache: 'no-store', ...options });
  if (!r.ok) {
    let detail = `HTTP ${r.status}`;
    try {
      const err = await r.json();
      if (err?.error) detail = err.error;
    } catch {
      // keep HTTP status fallback
    }
    const error = Error(detail);
    error.status = r.status;
    throw error;
  }
  return r.json();
}

function toHourIso(dt) {
  const copy = new Date(dt.getTime());
  copy.setUTCMinutes(0, 0, 0);
  return copy.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function getRangeBounds(range) {
  const now = new Date();
  const endDt = new Date(now.getTime() + 60 * 60 * 1000);
  let startDt;
  if (range === 'today') {
    startDt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (range === '30d') {
    startDt = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else {
    startDt = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  return { start: toHourIso(startDt), end: toHourIso(endDt) };
}

function setStatus(message, isError = false) {
  const el = $('analytics-status');
  if (!el) return;
  if (!message) {
    el.hidden = true;
    el.textContent = '';
    el.classList.remove('is-error');
    return;
  }
  el.hidden = false;
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

function renderBarList(target, rows, emptyText) {
  if (!target) return;
  if (!rows.length) {
    const li = document.createElement('li');
    li.textContent = emptyText;
    target.replaceChildren(li);
    return;
  }
  const max = Math.max(1, ...rows.map(r => r.count || 0));
  const items = rows.map(row => {
    const li = document.createElement('li');
    const header = document.createElement('div');
    header.className = 'bar-row';

    const labelWrap = document.createElement('span');
    labelWrap.className = 'bar-label';
    labelWrap.textContent = row.label;
    if (row.sub) {
      const sub = document.createElement('span');
      sub.className = 'bar-sub';
      sub.textContent = row.sub;
      labelWrap.append(sub);
    }

    const countEl = document.createElement('span');
    countEl.className = 'bar-count';
    countEl.textContent = row.count.toLocaleString();

    const meter = document.createElement('progress');
    meter.className = 'bar-meter';
    meter.max = 100;
    meter.value = Math.max(4, Math.round((row.count / max) * 100));

    header.append(labelWrap, countEl);
    li.append(header, meter);
    return li;
  });
  target.replaceChildren(...items);
}

function storedToken() {
  try {
    return normalizeToken(localStorage.getItem(TOKEN_KEY));
  } catch {
    return '';
  }
}

function saveToken(token) {
  const cleaned = normalizeToken(token);
  try {
    if (cleaned) localStorage.setItem(TOKEN_KEY, cleaned);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function gcFetch(endpoint, token, params, attempt = 0) {
  const isLocalProxy = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  const basePath = isLocalProxy ? `${location.origin}/api/goatcounter/` : `${GOATCOUNTER_BASE}/api/v0/`;
  const url = new URL(`${basePath}${endpoint}`);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, value);
  }
  const r = await fetch(url.href, {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (r.status === 429 && attempt < 2) {
    await sleep(1100);
    return gcFetch(endpoint, token, params, attempt + 1);
  }
  if (!r.ok) {
    let detail = `HTTP ${r.status}`;
    try {
      const err = await r.json();
      if (err?.error) detail = err.error;
    } catch {
      // keep HTTP status fallback
    }
    const error = Error(detail);
    error.status = r.status;
    throw error;
  }
  return r.json();
}

async function analytics() {
  const gen = ++analyticsGeneration;
  const token = storedToken();
  const bodyEl = $('analytics-body');
  const disconnectBtn = $('gc-disconnect');
  const tokenInput = $('gc-token');

  for (const btn of document.querySelectorAll('.range-btn')) {
    const active = btn.dataset.range === activeRange;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  if (!token) {
    if (bodyEl) bodyEl.hidden = true;
    if (disconnectBtn) disconnectBtn.hidden = true;
    $('metrics').textContent = 'Connect your read-only GoatCounter API token below to pull live traffic, WhatsApp/Instagram taps, referrers, locations, and devices directly into this local dashboard.';
    setStatus('');
    return;
  }

  if (disconnectBtn) disconnectBtn.hidden = false;
  if (tokenInput && !tokenInput.value) tokenInput.placeholder = 'Token saved in this browser (paste new token to replace)';
  $('metrics').textContent = 'Live data loaded directly from elevenlayers3d.goatcounter.com.';
  setStatus('Loading live analytics from GoatCounter…');

  const { start, end } = getRangeBounds(activeRange);
  try {
    // Pace requests under GoatCounter's 4 req/sec rate limit
    const totalRes = await gcFetch('stats/total', token, { start, end });
    if (gen !== analyticsGeneration) return;
    await sleep(300);
    const hitsRes = await gcFetch('stats/hits', token, { start, end, limit: '50' });
    if (gen !== analyticsGeneration) return;

    const hitsList = Array.isArray(hitsRes) ? hitsRes : hitsRes?.hits || [];
    const pageHits = hitsList.filter(item => !item.event);
    const eventHits = hitsList.filter(item => Boolean(item.event));

    const pageviews = pageHits.reduce((sum, item) => sum + (item.count || 0), 0);
    const eventsCount = totalRes?.total_events ?? eventHits.reduce((sum, item) => sum + (item.count || 0), 0);
    const totalCount = totalRes?.total ?? pageviews + eventsCount;

    $('stat-pageviews').textContent = pageviews.toLocaleString();
    $('stat-events').textContent = eventsCount.toLocaleString();
    $('stat-total').textContent = totalCount.toLocaleString();
    $('stat-updated').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    renderBarList(
      $('panel-events'),
      eventHits
        .sort((a, b) => (b.count || 0) - (a.count || 0))
        .map(item => ({
          label: EVENT_LABELS[item.path] || item.title || item.path,
          sub: item.path,
          count: item.count || 0,
        })),
      'No WhatsApp or studio button clicks recorded in this range yet.',
    );

    renderBarList(
      $('panel-pages'),
      pageHits
        .sort((a, b) => (b.count || 0) - (a.count || 0))
        .slice(0, 8)
        .map(item => ({
          label: item.path || '/',
          sub: item.title || '',
          count: item.count || 0,
        })),
      'No page visits recorded in this range yet.',
    );

    if (bodyEl) bodyEl.hidden = false;

    await sleep(300);
    if (gen !== analyticsGeneration) return;
    const refsRes = await gcFetch('stats/toprefs', token, { start, end, limit: '8' });
    if (gen !== analyticsGeneration) return;
    const refs = (refsRes?.stats || []).map(item => ({
      label: item.name || item.id || 'Direct / QR',
      count: item.count || 0,
    }));
    renderBarList($('panel-referrers'), refs, 'No referrer breakdown recorded yet.');

    await sleep(300);
    if (gen !== analyticsGeneration) return;
    const locsRes = await gcFetch('stats/locations', token, { start, end, limit: '6' });
    if (gen !== analyticsGeneration) return;
    const locs = (locsRes?.stats || []).map(item => ({
      label: item.name || item.id || 'Unknown',
      count: item.count || 0,
    }));
    renderBarList($('panel-locations'), locs, 'No location data recorded yet.');

    await sleep(300);
    if (gen !== analyticsGeneration) return;
    const sysRes = await gcFetch('stats/systems', token, { start, end, limit: '6' });
    if (gen !== analyticsGeneration) return;
    const systems = (sysRes?.stats || []).map(item => ({
      label: item.name || item.id || 'Other device',
      count: item.count || 0,
    }));
    renderBarList($('panel-systems'), systems, 'No device data recorded yet.');

    setStatus('');
  } catch (error) {
    if (gen !== analyticsGeneration) return;
    if (bodyEl) bodyEl.hidden = true;
    const msg = error.status === 401 || error.status === 403
      ? 'GoatCounter rejected this API token (401/403). Make sure it has Read statistics permission.'
      : `Could not fetch GoatCounter stats (${error.message}).`;
    setStatus(msg, true);
  }
}

async function gallery() {
  try {
    const res = await fetch('../', { cache: 'no-store' });
    if (!res.ok) throw Error();
    const template = document.createElement('template');
    template.innerHTML = await res.text();
    const slides = [...template.content.querySelectorAll('#product-track .product-slide')];
    if (!slides.length) throw Error();
    $('count').textContent = slides.length;
    $('imports').textContent = slides.filter(s => s.hasAttribute('data-imported')).length;
    const photos = slides.slice(0, 3).map(s => {
      const source = s.querySelector('img');
      const img = document.createElement('img');
      const url = new URL('../' + source.getAttribute('src'), location.href);
      if (url.origin === location.origin) img.src = url.href;
      img.alt = s.querySelector('h3')?.textContent || '';
      img.title = img.alt;
      return img;
    });
    $('previews').replaceChildren(...photos);
  } catch {
    $('count').textContent = '—';
    $('imports').textContent = '—';
    $('previews').textContent = 'Gallery unavailable.';
  }
}

async function runs() {
  try {
    const { workflow_runs } = await json(api + '/runs?branch=main&per_page=15');
    const rows = workflow_runs.slice(0, 5).map(run => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = 'https://github.com/' + repo + '/actions/runs/' + encodeURIComponent(run.id);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = run.display_title + ' · ' + (run.conclusion || run.status).replaceAll('_', ' ');
      li.append(a, document.createElement('br'), date(run.created_at));
      return li;
    });
    if (!rows.length) $('runs').textContent = 'No updates recorded yet.';
    else $('runs').replaceChildren(...rows);
  } catch {
    $('runs').textContent = 'Update history unavailable. Check the repository’s Actions tab for the latest run.';
  }
}

async function refresh() {
  await Promise.all([analytics(), gallery(), runs()]);
}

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

$('gc-auth-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const value = $('gc-token')?.value.trim();
  if (!value) {
    setStatus('Paste a GoatCounter API token first.', true);
    $('gc-token')?.focus();
    return;
  }
  saveToken(value);
  $('gc-token').value = '';
  analytics();
});

$('gc-disconnect')?.addEventListener('click', () => {
  saveToken('');
  if ($('gc-token')) $('gc-token').placeholder = 'Paste GoatCounter API token…';
  analytics();
});

for (const btn of document.querySelectorAll('.range-btn')) {
  btn.addEventListener('click', () => {
    const next = btn.dataset.range || '7d';
    if (next === activeRange) return;
    activeRange = next;
    analytics();
  });
}

$('refresh')?.addEventListener('click', refresh);
refresh();
