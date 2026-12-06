'use client';

import { useEffect, useState } from 'react';
import { marketSnapshot, marketSources, refreshMarket } from '@/lib/market';
import styles from './market-ticker.module.css';

const number = new Intl.NumberFormat('mn-MN', { maximumFractionDigits: 2 });

export function MarketTicker() {
  const [data, setData] = useState(marketSnapshot);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync(); media.addEventListener('change', sync);
    let active = true;
    let pending = false;
    let current = marketSnapshot;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        current = await refreshMarket(current);
        if (active) setData(current);
      } finally { pending = false; }
    }
    void refresh();
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => { active = false; clearInterval(timer); media.removeEventListener('change', sync); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  const quoteText = (quote: typeof data.quotes[number]) => `${number.format(quote.price)} ₮${quote.changePercent === null ? '' : ' (' + (quote.changePercent > 0 ? '+' : '') + number.format(quote.changePercent) + '%)'}`;
  return <section className={styles.strip} aria-label="Хувьцааны ханш ба инфляц">
    <div className={styles.bar}>
      <button className={styles.label} type="button" aria-expanded={expanded} aria-controls="market-details" onClick={() => setExpanded(!expanded)}>
        <span className={styles.signal} aria-hidden="true">▥</span>Зах зээл
      </button>
      <div className={styles.window} tabIndex={0} aria-label="Ханшийн мэдээлэл" data-static={paused || expanded || reduced}>
        <div className={styles.track}>{[false, true].map(copy => <div key={String(copy)} className={styles.run} aria-hidden={copy || undefined}>
          <span>МХБ · <time dateTime={data.tradingDate}>{data.tradingDate.replaceAll('-', '.')}</time></span>
          {data.quotes.map(quote => <span key={quote.symbol}><b>{quote.name}</b> {quoteText(quote)}</span>)}
          <span>Үнийн мэдээлэл · ДТА (dta.mn)</span>
          <span><b>Жилийн инфляц</b> {number.format(data.inflation.rate)}% · ҮСХ · {data.inflation.month.replace('-', '.')}</span>
        </div>)}</div>
      </div>
      {!reduced && <button type="button" className={styles.pause} aria-label={paused ? 'Ханшийн гүйлгээг үргэлжлүүлэх' : 'Ханшийн гүйлгээг түр зогсоох'} onClick={() => setPaused(!paused)}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">{paused ? <path d="m4 2 10 6-10 6z"/> : <path d="M3 2h3v12H3zM10 2h3v12h-3z"/>}</svg>
      </button>}
    </div>
    {expanded && <div className={styles.details} id="market-details">
      <div><strong>Хаалтын ханш · {data.tradingDate}</strong>
        <ul>{data.quotes.map(quote => <li key={quote.symbol}><a href={quote.sourceUrl}>{quote.name} ({quote.symbol})</a><b>{quoteText(quote)}</b></li>)}</ul>
        <a href={marketSources.stocks}>МХБ · ДТА (dta.mn)</a>
      </div>
      <div><strong>Монгол Улсын жилийн инфляц</strong><p>{data.inflation.month} · <b>{number.format(data.inflation.rate)}%</b></p><a href={marketSources.inflation}>Үндэсний статистикийн хороо</a></div>
    </div>}
  </section>;
}
