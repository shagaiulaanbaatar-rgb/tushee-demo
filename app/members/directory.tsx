'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { constituencies, members, normalize, parties, partyFor, type Member } from '@/lib/data';
import { Icon, ShareButton } from '@/components/ui';
import { MemberCard } from '@/components/member-card';
import styles from './directory.module.css';

type Option = { value: string; label: string };
type Filter = { key: string; label: string; options: Option[]; match: (member: Member) => string | undefined };
const sortText = (left: string, right: string) => left.localeCompare(right, 'mn');
const byName = [...members].sort((a, b) => sortText(a.shortName.split('.').at(-1) ?? a.shortName, b.shortName.split('.').at(-1) ?? b.shortName) || sortText(a.shortName, b.shortName));
const categories = (values: (string | undefined)[]) => Array.from(new Set(values.filter((value): value is string => Boolean(value)))).sort(sortText).map(value => ({ value, label: value }));
const filters: Filter[] = [
  { key: 'party', label: 'Нам, эвсэл', options: parties.map(party => ({ value: party.id, label: party.name })), match: member => member.partyId },
  { key: 'mandate', label: 'Сонгогдсон хэлбэр', options: [{ value: 'district', label: 'Тойргоос' }, { value: 'list', label: 'Намын жагсаалтаар' }], match: member => member.mandate },
  { key: 'district', label: 'Сонгуулийн тойрог', options: constituencies.map(row => ({ value: String(row.id), label: `${row.id}-р тойрог` })), match: member => String(member.constituency) },
  { key: 'committee', label: 'Байнгын хороо', options: categories(members.map(member => member.committee?.title)), match: member => member.committee?.title },
  { key: 'profession', label: 'Мэргэжил', options: categories(members.map(member => member.profession?.title)), match: member => member.profession?.title },
];

function CompareTray({ selected, message, remove }: { selected: Member[]; message: string; remove: (member: Member) => void }) {
  const [left, right] = selected;
  return <section className={styles.tray} aria-label="Харьцуулах сонголт">
    <div className={styles.trayMain}>
      <div className={styles.trayStatus} role="status"><Icon name="scale" size={19}/><strong>{selected.length}/2 гишүүн сонгосон</strong></div>
      <div className={styles.chips}>{selected.map(member => (
        <button type="button" className={styles.chip} id={`compare-choice-${member.id}`} key={member.id} aria-label={`${member.shortName} гишүүнийг сонголтоос хасах`} onClick={() => remove(member)}>
          {member.shortName}<Icon name="close" size={15}/>
        </button>
      ))}</div>
    </div>
    {right && left ? <Link className="button button-primary" href={`/compare/?left=${left.id}&right=${right.id}`}>Сонгосон гишүүдийг харьцуулах</Link> : <span className={styles.trayHint}>Дахин нэг гишүүн сонгоно уу.</span>}
    <p className={message ? styles.selectionMessage : 'sr-only'} role="status">{message}</p>
  </section>;
}

export function Directory() {
  const params = useSearchParams();
  const searchInput = useRef<HTMLInputElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const query = params.get('q') ?? '';
  const term = normalize(query);
  const selected = Object.fromEntries(filters.map(field => [field.key, params.get(field.key) ?? '']));
  const active = filters.filter(field => selected[field.key]);
  const [expanded, setExpanded] = useState(false);
  const [comparison, setComparison] = useState<Member[]>([]);
  const [selectionMessage, setSelectionMessage] = useState('');
  const visible = byName.filter(member => (
    [member.name, member.shortName, ...member.aliases, ...partyFor(member).aliases].some(name => normalize(name).includes(term)) &&
    active.every(field => field.match(member) === selected[field.key])
  ));

  useEffect(() => {
    if (searchInput.current && query === (new URLSearchParams(window.location.search).get('q') ?? '')) {
      if (searchInput.current.value !== query) searchInput.current.value = query;
    }
  }, [query]);

  function change(key: string, value: string) {
    const search = new URLSearchParams(window.location.search);
    if (value) search.set(key, value);
    else search.delete(key);
    window.history.replaceState(null, '', `${window.location.pathname}${search.size ? `?${search}` : ''}`);
  }

  function clear() {
    window.history.replaceState(null, '', window.location.pathname);
    searchInput.current?.focus();
  }

  function toggle(member: Member) {
    if (comparison.some(entry => entry.id === member.id)) {
      setComparison(comparison.filter(entry => entry.id !== member.id));
      setSelectionMessage('');
    } else if (comparison.length === 2) {
      setSelectionMessage('Өөр гишүүн нэмэхийн тулд сонгосон хоёр гишүүнийхээ нэгийг хасна уу.');
    } else {
      setComparison([...comparison, member]);
      setSelectionMessage('');
    }
  }

  function removeFromTray(member: Member) {
    const other = comparison.find(entry => entry.id !== member.id);
    const target = document.getElementById(other ? `compare-choice-${other.id}` : `compare-toggle-${member.id}`);
    toggle(member);
    (target ?? searchInput.current)?.focus();
  }

  return <>
    <div className={styles.controls}>
      <div className={styles.searchRow}>
        <div role="search" aria-label="Гишүүдээс хайх" className={styles.searchControl}>
          <label htmlFor="member-search">Гишүүний нэрээр хайх</label>
          <div className={styles.searchField}>
            <Icon name="search"/>
            <input id="member-search" type="search" placeholder="Жишээ нь С.Цэнгүүн, Tsenguun" defaultValue={query} ref={searchInput} onChange={event => change('q', event.target.value)}/>
            {query && <button type="button" className="icon-button" aria-label="Хайлтыг арилгах" onClick={() => { change('q', ''); searchInput.current?.focus(); }}><Icon name="close" size={18}/></button>}
          </div>
        </div>
        <button type="button" className="button button-secondary" ref={filterButton} aria-controls="member-filters" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <Icon name="list" size={18}/>Шүүлтүүр{active.length ? ` (${active.length})` : ''}<Icon name="chevron" size={16}/>
        </button>
      </div>
      <div className={styles.filterGrid} id="member-filters" hidden={!expanded}>
        {filters.map(field => <div key={field.key}>
          <label htmlFor={`filter-${field.key}`}>{field.label}</label>
          <select id={`filter-${field.key}`} value={selected[field.key]} onChange={event => change(field.key, event.target.value)}>
            <option value="">Бүгд</option>{field.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
          </select>
        </div>)}
      </div>
      {active.length > 0 && <div className={`${styles.chips} ${styles.activeFilters}`} aria-label="Идэвхтэй шүүлтүүр">
        {active.map(field => {
          const value = field.options.find(option => option.value === selected[field.key])?.label ?? selected[field.key];
          return <button type="button" className={styles.chip} key={field.key} aria-label={`${value} шүүлтүүрийг арилгах`} onClick={() => { change(field.key, ''); filterButton.current?.focus(); }}>
            {value}<Icon name="close" size={15}/>
          </button>;
        })}
      </div>}
    </div>
    <div className={styles.resultsHead}>
      <p role="status"><strong>{visible.length}</strong> гишүүн</p>
      {(query || active.length > 0) && <div className="button-row">
        <button type="button" className="button button-text" onClick={clear}>Бүгдийг арилгах</button>
        <ShareButton label="Хайлтын холбоос хуулах"/>
      </div>}
    </div>
    <div className={styles.results}>
      {visible.length ? <ul className={`member-grid ${styles.cards}`}>
        {visible.map(member => {
          const picked = comparison.some(entry => entry.id === member.id);
          return <li key={member.id} className={styles.memberResult}>
            <MemberCard member={member}/>
            <div className={styles.cardActions}>
              <button type="button" className={styles.compareSelect} id={`compare-toggle-${member.id}`} aria-pressed={picked} aria-label={`${member.shortName} гишүүнийг харьцуулах`} onClick={() => toggle(member)}>
                <Icon name={picked ? 'check' : 'scale'} size={18}/>Харьцуулах
              </button>
            </div>
          </li>;
        })}
      </ul> : <div className="card empty-state">
        <span className="stat-icon"><Icon name="search"/></span>
        <h2>Тохирох гишүүн олдсонгүй</h2><p>Нэрийн бичлэгээ шалгах эсвэл шүүлтүүрээ өөрчилж үзээрэй.</p>
        <button type="button" className="button button-secondary" onClick={clear}>Бүх гишүүнийг харах</button>
      </div>}
      {comparison.length > 0 && <CompareTray selected={comparison} message={selectionMessage} remove={removeFromTray}/>}
    </div>
  </>;
}
