import { feedbackApi } from '../lib/feedback-api.mjs';
import { marketResponse } from './market.mjs';
import assets from 'tushee:export';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/feedback')) return feedbackApi(request, env.DB);
    if (pathname === '/api/market' && request.method === 'GET') return marketResponse();
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
    let path;
    try { path = decodeURIComponent(pathname); } catch { return new Response(null, { status: 400 }); }
    const key = path.endsWith('/') ? path + 'index.html' : path;
    const entry = assets[key] ?? assets[key + '/index.html'];
    const [type, gzip, encoded] = entry ?? assets['/404.html'];
    const headers = {
      'Content-Type': type,
      'Cache-Control': key.startsWith('/_next/static/') ? 'private, max-age=31536000, immutable' : 'private, no-cache',
    };
    const init = { status: entry ? 200 : 404, headers };
    if (request.method === 'HEAD') return new Response(null, init);
    const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
    const body = gzip ? new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')) : bytes;
    return new Response(body, init);
  },
};
