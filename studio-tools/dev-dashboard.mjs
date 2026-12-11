import { execFile } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

function parseArgs(argv) {
  let port = Number(process.env.DEV_DASHBOARD_PORT || 4174);
  let openBrowser = true;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--no-open') openBrowser = false;
    else if (arg === '--port' && argv[i + 1]) port = Number(argv[++i]);
    else if (arg.startsWith('--port=')) port = Number(arg.slice('--port='.length));
    else throw Error('Usage: node studio-tools/dev-dashboard.mjs [--port <number>] [--no-open]');
  }
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw Error('Provide a valid port between 1 and 65535.');
  }
  return { port, openBrowser };
}

const { port, openBrowser } = parseArgs(process.argv.slice(2));
const resolvedRoot = path.resolve(root);

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
  if (reqUrl.pathname.startsWith('/api/goatcounter/')) {
    const endpoint = reqUrl.pathname.slice('/api/goatcounter/'.length);
    if (!/^stats\/(?:total|hits|toprefs|locations|systems|browsers)$/.test(endpoint)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unsupported analytics endpoint.' }));
      return;
    }
    const auth = req.headers.authorization;
    if (!auth) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing Authorization header.' }));
      return;
    }
    try {
      const upstreamUrl = new URL(`https://elevenlayers3d.goatcounter.com/api/v0/${endpoint}${reqUrl.search}`);
      const upstream = await fetch(upstreamUrl, {
        headers: { Authorization: auth, Accept: 'application/json' },
      });
      const body = await upstream.text();
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(body);
    } catch (error) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message || 'Upstream GoatCounter request failed.' }));
    }
    return;
  }

  const clean = decodeURIComponent(reqUrl.pathname);
  let target = path.resolve(resolvedRoot, clean === '/' ? 'index.html' : clean.replace(/^\/+/, ''));
  if (!target.startsWith(resolvedRoot + path.sep) && target !== resolvedRoot) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (existsSync(target) && statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!existsSync(target) || !statSync(target).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  createReadStream(target).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}/developer/`;
  console.log(`Eleven Layers local Developer Dashboard running at ${url}`);
  console.log('Press Ctrl+C to stop.');
  if (openBrowser && process.platform === 'darwin') {
    execFile('open', [url], () => {});
  }
});
