import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localFeedback } from './local-api.mjs';
import { marketResponse } from '../worker/market.mjs';

const root = fileURLToPath(new URL('../out', import.meta.url));
const portFlag = process.argv.findIndex(arg => arg === '-p' || arg === '--port');
const port = Number((portFlag >= 0 ? process.argv[portFlag + 1] : undefined) ?? process.env.TUSHEE_PREVIEW_PORT ?? process.env.PORT ?? '3000');
const dev = process.argv.includes('--dev');
const app = dev ? (await import('next')).default({ dev: true, hostname: '127.0.0.1', port }) : undefined;
if (app) await app.prepare();
const nextHandler = app?.getRequestHandler();
const contentTypes = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2',
};

async function findFile(pathname) {
  const candidate = resolve(root, `.${pathname}`);
  if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) return;
  const info = await stat(candidate).catch(() => null);
  if (info?.isFile()) return candidate;
  if (info?.isDirectory()) {
    const index = resolve(candidate, 'index.html');
    if ((await stat(index).catch(() => null))?.isFile()) return index;
  }
}

const server = createServer(async (request, response) => {
  try {
    if (await localFeedback(request, response)) return;
    if (request.url?.split('?')[0] === '/api/market' && request.method === 'GET') {
      const market = await marketResponse();
      response.writeHead(market.status, Object.fromEntries(market.headers)).end(await market.text()); return;
    }
  } catch { response.writeHead(503).end(); return; }
  if (nextHandler) { await nextHandler(request, response); return; }
  if (!['HEAD', 'GET'].includes(request.method)) { response.writeHead(405).end(); return; }
  const file = await findFile(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).catch(() => null);
  const body = file ?? resolve(root, '404.html');
  response.writeHead(file ? 200 : 404, { 'Content-Type': contentTypes[extname(body)] ?? 'application/octet-stream' });
  if (request.method === 'HEAD') { response.end(); return; }
  const stream = createReadStream(body);
  stream.on('error', () => response.end());
  stream.pipe(response);
});
if (app) server.on('upgrade', app.getUpgradeHandler());
server.listen(port, '127.0.0.1', () => console.log(`Local site http://127.0.0.1:${port}/`));
