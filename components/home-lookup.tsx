'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import type { Place } from '@/lib/data';
import { searchSite } from '@/lib/search';
import { PlacePicker } from './place-picker';
import { Icon } from './ui';

const tabs = [
  { label: 'Аймаг, дүүргээр', icon: 'pin' },
  { label: 'Гишүүний нэрээр', icon: 'users' },
];

export function HomeLookup({ places }: { places: Place[] }) {
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const uid = useId();
  const results = searchSite(query, 'member', 3);

  function switchTab(event: KeyboardEvent<HTMLButtonElement>) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - active;
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

  return <div className="home-lookup">
    <div className="lookup-tabs" role="tablist" aria-label="Гишүүн хайх арга">
      {tabs.map((tab, index) => <button key={tab.icon} id={`${uid}-tab-${index}`} type="button" role="tab"
        aria-selected={active === index} aria-controls={`${uid}-panel-${index}`} tabIndex={active === index ? 0 : -1}
        onClick={() => setActive(index)} onKeyDown={switchTab}>
        <Icon name={tab.icon} size={18}/>{tab.label}
      </button>)}
    </div>
    <div className="lookup-panel" id={`${uid}-panel-0`} role="tabpanel" aria-labelledby={`${uid}-tab-0`} hidden={active !== 0}>
      <PlacePicker places={places}/>
    </div>
    <div className="lookup-panel" id={`${uid}-panel-1`} role="tabpanel" aria-labelledby={`${uid}-tab-1`} hidden={active !== 1}>
      <form className="place-form" action="/members/" method="get">
        <label htmlFor={`${uid}-name`}>Гишүүний нэр</label>
        <div className="place-form-row">
          <div className="place-field"><Icon name="search" size={19}/><input id={`${uid}-name`} name="q" type="search" autoComplete="off"
            value={query} onChange={event => setQuery(event.target.value)} placeholder="Жишээ нь Н.Учрал, Tsenguun"/></div>
          <button className="button button-primary" type="submit">Гишүүн хайх</button>
        </div>
      </form>
      {query.trim() ? <>
        <span className="sr-only" role="status">{results.length ? `${results.length} тохирох гишүүнийг харууллаа.` : 'Тохирох гишүүн олдсонгүй.'}</span>
        {results.length ? <ul className="lookup-results">{results.map(result => <li key={result.href}>
          <Link href={result.href}><strong>{result.title}</strong><span>{result.detail}</span></Link>
        </li>)}</ul> : <p className="lookup-hint">Нэрээ шалгаад дахин хайгаарай.</p>}
      </> : <Link className="lookup-all" href="/members/">Гишүүдийн жагсаалт</Link>}
    </div>
  </div>;
}
