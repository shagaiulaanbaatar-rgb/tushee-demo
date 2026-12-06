import checked from '../data/market.v1.json' with { type: 'json' };
import { fetchMarket } from '../lib/market-runtime.mjs';

let current = checked;
let expires = 0;
let pending;
export async function marketResponse() {
  if (Date.now() >= expires) {
    pending ??= fetchMarket(current).then(next => {
      current = next;
      expires = Date.now() + 15 * 60 * 1000;
    }).finally(() => { pending = undefined; });
    await pending;
  }
  return Response.json(current, { headers: { 'Cache-Control': 'private, max-age=60' } });
}
