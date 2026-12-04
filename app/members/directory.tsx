'use client';

import { useSearchParams } from 'next/navigation';
import { constituencies, members, normalize, parties, partyFor } from '@/lib/data';
import { Icon, ShareButton } from '@/components/ui';
import { MemberCard } from '@/components/member-card';

type Option = { value: string; label: string };
const sortText = (left: string, right: string) => left.localeCompare(right, 'mn');
const byName = [...members].sort((a, b) => sortText(a.shortName.split('.').at(-1) ?? a.shortName, b.shortName.split('.').at(-1) ?? b.shortName) || sortText(a.shortName, b.shortName));
const categories = (values: (string | undefined)[]) => Array.from(new Set(values.filter((value): value is string => Boolean(value)))).sort(sortText).map(value => ({ value, label: value }));
const group: { key: string; label: string; options: Option[] }[] = [
  { key: 'party', label: 'Нам, эвсэл', options: parties.map(party => ({ value: party.id, label: party.name })) },
  { key: 'mandate', label: 'Сонгогдсон хэлбэр', options: [{ value: 'district', label: 'Тойргоос' }, { value: 'list', label: 'Намын жагсаалтаар' }] },
  { key: 'district', label: 'Тойрог', options: constituencies.map(row => ({ value: String(row.id), label: `${row.id}-р тойрог` })) },
  { key: 'committee', label: 'Байнгын хороо', options: categories(members.map(member => member.committee?.title)) },
  { key: 'profession', label: 'Мэргэжил', options: categories(members.map(member => member.profession?.title)) },
];

export function Directory() {
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  const term = normalize(query);
  const selected = Object.fromEntries(group.map(field => [field.key, params.get(field.key) ?? '']));
  const visible = byName.filter(member => (
    [member.name, member.shortName, ...member.aliases, ...partyFor(member).aliases].some(name => normalize(name).includes(term)) &&
    (!selected.party || member.partyId === selected.party) &&
    (!selected.mandate || member.mandate === selected.mandate) &&
    (!selected.district || String(member.constituency) === selected.district) &&
    (!selected.committee || member.committee?.title === selected.committee) &&
    (!selected.profession || member.profession?.title === selected.profession)
  ));

  function change(key: string, value: string) {
    const search = new URLSearchParams(window.location.search);
    if (value) search.set(key, value);
    else search.delete(key);
    const suffix = search.size ? `?${search}` : '';
    window.history.replaceState(null, '', `${window.location.pathname}${suffix}`);
  }

  function clear() {
    window.history.replaceState(null, '', window.location.pathname);
  }

  return <>
    <div className="card directory-filter">
      <label htmlFor="member-search">Гишүүний нэрээр хайх</label>
      <div className="directory-search"><Icon name="search"/><input id="member-search" value={query} onChange={event => change('q', event.target.value)} type="search" placeholder="Жишээ нь С.Цэнгүүн, Tsenguun"/></div>
      <div className="filter-grid">{group.map(field => <div key={field.key}><label htmlFor={`filter-${field.key}`}>{field.label}</label><select id={`filter-${field.key}`} value={selected[field.key]} onChange={event => change(field.key, event.target.value)}>
        <option value="">Бүгд</option>{field.options.map(option => <option value={option.value} key={option.value}>{option.label}</option>)}
      </select></div>)}</div>
    </div>
    <div className="directory-results"><p role="status"><strong>{visible.length}</strong> гишүүн</p><div className="button-row"><button type="button" className="button button-text" onClick={clear}>Шүүлтүүр цэвэрлэх</button><ShareButton/></div></div>
    {visible.length ? <div className="member-grid">{visible.map(member => <MemberCard member={member} key={member.id}/>)}</div> : <div className="card empty-state"><span className="stat-icon"><Icon name="search"/></span><h2>Тохирох гишүүн олдсонгүй</h2><p>Нэрийн бичлэгээ шалгах эсвэл шүүлтүүрээ цэвэрлэж дахин хайгаарай.</p><button type="button" className="button button-secondary" onClick={clear}>Бүх гишүүнийг харах</button></div>}
  </>;
}
