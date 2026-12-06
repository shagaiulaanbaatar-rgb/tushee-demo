// Public MSE closing prices republished by DTA and the NSO's national, all-items CPI.
const companies = { APU: 'АПУ', KHAN: 'ХААН Банк', GLMT: 'Голомт банк', TTL: 'Тавантолгой' };
const seriesFor = symbol => `mn.equity.mse.${symbol.toLowerCase()}.price.mnt`;
const cpiTable = 'https://data.1212.mn/api/v1/en/NSO/Economy%2C%20environment/Consumer%20Price%20Index/DT_NSO_0600_010V1.px';

export const marketSources = {
  stocks: 'https://dta.mn/stocks',
  inflation: 'https://data.1212.mn/pxweb/mn/NSO/NSO__Economy%2C%20environment__Consumer%20Price%20Index/DT_NSO_0600_010V1.px/',
};

async function readJson(fetcher, url, body) {
  const init = { signal: AbortSignal.timeout(8000) };
  if (body) Object.assign(init, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body),
  });
  const response = await fetcher(url, init);
  if (!response.ok) throw new Error(`Upstream returned ${response.status}`);
  return response.json();
}

function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const day = new Date(value + 'T00:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

function dailyChange(current, previous) {
  if (!previous) return null;
  const prior = new Date(previous[0] + 'T00:00:00Z');
  // Only compare adjacent weekdays. A gap in the archive cannot establish a daily change.
  prior.setUTCDate(prior.getUTCDate() + (prior.getUTCDay() === 5 ? 3 : 1));
  if (prior.toISOString().slice(0, 10) !== current[0]) return null;
  return Math.round((current[1] / previous[1] - 1) * 10000) / 100;
}

async function latestCloses(fetcher) {
  const codes = Object.keys(companies).map(seriesFor);
  const response = await readJson(fetcher, 'https://dta.mn/mcp', {
    jsonrpc: '2.0', id: 1, method: 'tools/call',
    params: { name: 'get_panel', arguments: { codes, limit: 2 } },
  });
  if (response.result?.isError) throw new Error('Closing prices unavailable');
  const { panel } = JSON.parse(response.result.content.find(entry => entry.type === 'text').text);
  const observations = Object.entries(companies).flatMap(([symbol, name]) => {
    const series = panel.find(entry => entry.code === seriesFor(symbol));
    const points = (series?.data ?? []).filter(point => Array.isArray(point) && isDay(point[0]) &&
      Number.isFinite(point[1]) && point[1] > 0 && /^[a-z0-9]+$/i.test(point[2]))
      .sort((a, b) => a[0].localeCompare(b[0]));
    const last = points.at(-1);
    if (!last) return [];
    const quote = { symbol, name, price: last[1], changePercent: dailyChange(last, points.at(-2)), sourceUrl: `https://dta.mn/d/${last[2]}` };
    return [{ date: last[0], quote }];
  });
  const tradingDate = observations.map(row => row.date).sort().at(-1);
  if (!tradingDate) throw new Error('No dated closing prices');
  return { tradingDate, quotes: observations.filter(row => row.date === tradingDate).map(row => row.quote) };
}

async function latestInflation(fetcher) {
  // PxWeb codes months by position, so resolve the real period from current metadata.
  // Request json-stat2: its period label stays attached to the value if the table updates
  // between these two requests.
  const metadata = await readJson(fetcher, cpiTable);
  const byName = label => metadata.variables.find(variable => variable.text === label);
  const base = byName('Reference year'), group = byName('Group'), period = byName('Month');
  const newestBase = base.valueTexts.filter(label => /^\d{4}=100$/.test(label)).sort().at(-1);
  const months = period.valueTexts.filter(label => /^\d{4}-(0[1-9]|1[0-2])$/.test(label)).sort().reverse().slice(0, 3);
  const selection = (dimension, labels) => ({
    code: dimension.code,
    selection: { filter: 'item', values: labels.map(label => dimension.values[dimension.valueTexts.indexOf(label)]) },
  });
  const dataset = await readJson(fetcher, cpiTable, {
    query: [selection(base, [newestBase]), selection(group, ['Overall index']), selection(period, months)],
    response: { format: 'json-stat2' },
  });
  const category = dataset.dimension[period.code].category;
  const observations = Object.entries(category.label).map(([code, month]) => {
    const offset = Array.isArray(category.index) ? category.index.indexOf(code) : category.index[code];
    return { month, rate: dataset.value[offset] };
  }).filter(row => /^\d{4}-(0[1-9]|1[0-2])$/.test(row.month) && Number.isFinite(row.rate));
  const latest = observations.sort((a, b) => b.month.localeCompare(a.month))[0];
  if (!latest) throw new Error('No national CPI observation');
  return latest;
}

export async function fetchMarket(current, fetcher = fetch) {
  const [stockResult, cpiResult] = await Promise.allSettled([latestCloses(fetcher), latestInflation(fetcher)]);
  let { tradingDate, quotes, inflation } = current;
  if (stockResult.status === 'fulfilled' && stockResult.value.tradingDate >= tradingDate) {
    const next = stockResult.value;
    const combined = new Map((next.tradingDate === tradingDate ? quotes : []).map(quote => [quote.symbol, quote]));
    next.quotes.forEach(quote => combined.set(quote.symbol, quote));
    tradingDate = next.tradingDate;
    quotes = Object.keys(companies).map(symbol => combined.get(symbol)).filter(Boolean);
  }
  if (cpiResult.status === 'fulfilled' && cpiResult.value.month >= inflation.month) inflation = cpiResult.value;
  return { tradingDate, quotes, inflation };
}
