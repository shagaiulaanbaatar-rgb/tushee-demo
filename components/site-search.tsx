'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { searchSite, type SearchKind } from '@/lib/search';
import { Icon } from './ui';

const sections: { kind: SearchKind; label: string; icon: string; href: string }[] = [
  { kind: 'place', label: 'Аймаг, дүүрэг', icon: 'pin', href: '/districts/' },
  { kind: 'member', label: 'Гишүүд', icon: 'users', href: '/members/' },
  { kind: 'bill', label: 'Хууль, төсөл', icon: 'file', href: '/bills/' },
];

export function SiteSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const id = useId();
  const groups = sections.map(section => ({ ...section, results: searchSite(query, section.kind) }));
  const count = groups.reduce((total, group) => total + group.results.length, 0);

  return <>
    <button ref={trigger} type="button" className="button button-secondary site-search-button" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      input.current?.focus();
    }}><Icon name="search" size={19}/>Хайх</button>
    <dialog ref={dialog} className="source-dialog search-dialog" aria-labelledby={`${id}-heading`} onClose={() => trigger.current?.focus()}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          dialog.current?.close();
        }
      }}>
      <div className="source-dialog-top"><h2 id={`${id}-heading`}>Түшээ.mn-ээс хайх</h2><button type="button" className="icon-button" aria-label="Хаах" onClick={() => dialog.current?.close()}><Icon name="close"/></button></div>
      <label htmlFor={`${id}-query`}>Аймаг, дүүрэг, гишүүн эсвэл хуулийн нэр</label>
      <div className="place-field"><Icon name="search"/><input ref={input} id={`${id}-query`} type="search" autoComplete="off" value={query}
        onChange={event => setQuery(event.target.value)} placeholder="Жишээ нь Сүхбаатар, Цэнгүүн, төсөв"/></div>
      {query.trim() ? <>
        <p className="search-count" role="status">{count ? `${count} илэрцийг харууллаа` : 'Тохирох мэдээлэл олдсонгүй'}</p>
        {groups.filter(group => group.results.length).map(group => <section key={group.kind} className="search-group" aria-label={group.label}>
          <h3>{group.label}</h3><ul className="lookup-results">{group.results.map(result => <li key={result.href}>
            <Link href={result.href} onClick={() => dialog.current?.close()}><strong>{result.title}</strong><span>{result.detail}</span></Link>
          </li>)}</ul>
        </section>)}
      </> : <div className="search-shortcuts">{sections.map(section => <Link key={section.kind} className="button button-secondary"
        href={section.href} onClick={() => dialog.current?.close()}><Icon name={section.icon} size={17}/>{section.label}</Link>)}</div>}
    </dialog>
  </>;
}
