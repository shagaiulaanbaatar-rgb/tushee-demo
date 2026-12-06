import checked from '@/data/market.v1.json';
import { fetchMarket } from './market-runtime.mjs';

export { marketSources } from './market-runtime.mjs';

export interface MarketSnapshot {
  tradingDate: string;
  quotes: Array<{
    symbol: string;
    name: string;
    price: number;
    changePercent: number | null;
    sourceUrl: string;
  }>;
  inflation: { month: string; rate: number };
}

export const marketSnapshot: MarketSnapshot = checked;

export async function refreshMarket(current: MarketSnapshot): Promise<MarketSnapshot> {
  try {
    const response = await fetch('/api/market', { signal: AbortSignal.timeout(18000) });
    if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
      const next: MarketSnapshot = await response.json();
      if (/^\d{4}-\d{2}-\d{2}$/.test(next.tradingDate) && Array.isArray(next.quotes) && next.quotes.length &&
          next.quotes.every(quote => Number.isFinite(quote.price) && quote.price > 0 && typeof quote.name === 'string' &&
            typeof quote.symbol === 'string' && /^https:\/\/dta\.mn\/d\/[a-z\d]+$/i.test(quote.sourceUrl) &&
            (quote.changePercent === null || Number.isFinite(quote.changePercent))) &&
          /^\d{4}-\d{2}$/.test(next.inflation.month) && Number.isFinite(next.inflation.rate)) {
        const prices = next.tradingDate >= current.tradingDate ? next : current;
        return {
          tradingDate: prices.tradingDate, quotes: prices.quotes,
          inflation: next.inflation.month >= current.inflation.month ? next.inflation : current.inflation,
        };
      }
    }
  } catch { /* The local static export can also query the two public providers. */ }
  return fetchMarket(current);
}
