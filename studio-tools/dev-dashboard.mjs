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

const server = http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]);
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
