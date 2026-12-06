'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import topics from '@/data/feedback-topics.json';
import type { feedbackPeople } from '@/lib/feedback-people.mjs';
import { normalize } from '@/lib/format.mjs';
import { Icon } from './ui';
import styles from './feedback.module.css';

type Row = { member: string; topic: string; total: number };
type Person = (typeof feedbackPeople)[number];
type BallotMember = Pick<Person, 'id' | 'shortName'>;
const icons: Record<string, string> = { platform: 'book', district: 'pin', bills: 'file', attendance: 'calendar' };

function Portrait({ person }: { person: Person }) {
  return <span className={styles.portrait} aria-hidden="true">{person.portrait
    ? <img src={person.portrait} alt="" width="48" height="52" loading="lazy"/>
    : person.shortName.split('.').map((s: string) => s[0]).join('')}</span>;
}

function MemberPicker({ people, onPick, focusOnOpen }: { people: Person[]; onPick: (p: Person) => void; focusOnOpen: boolean }) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(5);
  const uid = useId();
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focusOnOpen) search.current?.focus(); }, [focusOnOpen]);
  const term = normalize(query);
  const matches = people.filter(p => [p.name, p.shortName, ...p.aliases].some(text => normalize(text).includes(term)));
  return <>
    <h2>Гишүүнээ сонгох</h2>
    <label htmlFor={uid} className={styles.searchLabel}>Нэр, аймаг эсвэл дүүргээр хайх</label>
    <div className={styles.search}><Icon name="search" size={19}/>
      <input id={uid} ref={search} type="search" autoComplete="off" value={query} onChange={e => { setQuery(e.target.value); setLimit(5); }}/>
    </div>
    <p className={styles.meta} role="status">{matches.length ? `${matches.length} гишүүнээс ${Math.min(limit, matches.length)}-ыг харуулж байна` : 'Гишүүн олдсонгүй. Нэр эсвэл байршлаа өөрчилж хайна уу.'}</p>
    <ul className={styles.people}>{matches.slice(0, limit).map(person => <li key={person.id}>
      <button type="button" onClick={() => onPick(person)}><Portrait person={person}/>
        <span><strong>{person.name}</strong><small>{person.district} · {person.party}</small></span><span className={styles.pickMark} aria-hidden="true">Сонгох</span>
      </button>
    </li>)}</ul>
    {matches.length > limit && <button className={styles.more} type="button" onClick={() => setLimit(n => n + 10)}>Дараагийн {Math.min(10, matches.length - limit)} гишүүнийг харах</button>}
  </>;
}

function Ballot({ member, onSaved }: { member: BallotMember; onSaved: () => void }) {
  const [choice, setChoice] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const uid = useId();
  const key = 'tushee-feedback-' + member.id;
  useEffect(() => {
    function restore() {
      try {
        const value = localStorage.getItem(key) ?? '';
        setSaved(value); setChoice(value); setMessage(''); setError(false);
      } catch { /* A storage error can be explained when submitting. */ }
    }
    restore();
    function sync(e: StorageEvent) { if (e.key === key || e.key === null) restore(); }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!choice || busy || saved === choice) return;
    setBusy(true); setMessage(''); setError(false);
    try {
      let token = localStorage.getItem('tushee-ballot');
      if (!token) { token = crypto.randomUUID(); localStorage.setItem('tushee-ballot', token); }
      const response = await fetch('/api/feedback/' + member.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: choice, token }),
      });
      if (!response.ok || !Array.isArray((await response.json()).rows)) throw Error();
      try { localStorage.setItem(key, choice); } catch { /* The service confirmed the vote. */ }
      setSaved(choice);
      setMessage(saved ? 'Таны саналыг шинэчиллээ.' : 'Таны саналыг бүртгэлээ.');
      onSaved();
    } catch {
      setError(true); setMessage('Саналыг баталгаажуулж чадсангүй. Холболт болон хөтчийн санах ойг шалгаад дахин илгээнэ үү.');
    } finally { setBusy(false); }
  }
  return <form className={styles.ballot} onSubmit={submit}>
    <fieldset disabled={busy}><legend>Тайлан авах сэдвээ сонгоно уу</legend>
      {topics.map(topic => <label className={styles.option} key={topic.id}>
        <span className={styles.topicIcon}><Icon name={icons[topic.id]} size={19}/></span>
        <span>{topic.label}{saved === topic.id && <small>Таны өгсөн санал</small>}</span>
        <input type="radio" name={uid} value={topic.id} checked={choice === topic.id} onChange={() => { setChoice(topic.id); setMessage(''); setError(false); }} required/>
      </label>)}
    </fieldset>
    <button type="submit" className="button button-primary" disabled={busy || !choice || choice === saved}>
      {busy ? 'Хадгалж байна…' : saved && saved === choice ? 'Санал хадгалагдсан' : saved ? 'Саналаа шинэчлэх' : 'Саналаа илгээх'}
    </button>
    <p role="status" className={error ? styles.error : styles.hint}>{message || 'Энэ хөтчөөс гишүүн бүрд нэг санал өгч, дараа нь өөрчилж болно.'}</p>
  </form>;
}

function Results({ member, revision }: { member?: BallotMember; revision: number }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const memberId = member?.id;
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch('/api/feedback' + (memberId ? '/' + memberId : ''), { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!Array.isArray(data.rows)) throw Error();
        if (!controller.signal.aborted) { setRows(data.rows); setStatus('ready'); }
      }).catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [memberId, revision, attempt]);

  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return <div className={styles.results}>
    {status === 'ready' ? <>
      <div className={styles.count}><strong>{total.toLocaleString('mn-MN')}</strong><span>нийт санал</span></div>
      {!total && <p className={styles.hint}>Одоогоор санал ирээгүй байна.</p>}
      <ul className={styles.bars}>{topics.map(topic => {
        const count = rows.reduce((sum, row) => sum + (row.topic === topic.id ? row.total : 0), 0);
        const percent = total ? 100 * count / total : 0;
        return <li key={topic.id}><div><span>{topic.label}</span><b>{count} санал{total > 0 && <small> · {Math.round(percent)}%</small>}</b></div>
          <div className={styles.track} aria-hidden="true"><i style={{width: percent + '%'}}/></div>
        </li>;
      })}</ul>
    </> : <p role="status" className={styles.hint}>{status === 'loading' ? 'Саналын дүнг уншиж байна…' : 'Саналын дүнг уншиж чадсангүй.'}</p>}
    <button type="button" className={styles.refresh} onClick={() => setAttempt(n => n + 1)} disabled={status === 'loading'}>
      {status === 'error' ? 'Дахин оролдох' : 'Дүнг шинэчлэх'}
    </button>
  </div>;
}

export function MemberFeedback({ member }: { member: BallotMember }) {
  const [revision, setRevision] = useState(0);
  return <section id="feedback" className={styles.profile} aria-labelledby="feedback-title">
    <small className={styles.meta}>Демо санал асуулга</small><h2 id="feedback-title">Иргэдийн санал</h2>
    <div className={styles.profileGrid}>
      <Ballot member={member} onSaved={() => setRevision(n => n + 1)}/>
      <div className={styles.profileResults}><h3>{member.shortName} гишүүний саналын дүн</h3>
        <Results member={member} revision={revision}/><Link href="/feedback/">Бүх гишүүний саналын дүн</Link>
      </div>
    </div>
  </section>;
}

export function FeedbackDashboard({ people }: { people: Person[] }) {
  const [member, setMember] = useState<Person>();
  const [all, setAll] = useState(false);
  const [revision, setRevision] = useState(0);
  const interacted = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    function readLocation() {
      const id = new URLSearchParams(window.location.search).get('member');
      setMember(people.find(person => person.id === id)); setAll(false);
    }
    readLocation();
    window.addEventListener('popstate', readLocation);
    return () => window.removeEventListener('popstate', readLocation);
  }, [people]);
  function chooseMember(person?: Person) {
    const url = new URL(window.location.href);
    if (person) url.searchParams.set('member', person.id);
    else url.searchParams.delete('member');
    window.history.pushState(null, '', url);
    interacted.current = true;
    setMember(person); setAll(false);
  }
  useEffect(() => { if (member && interacted.current) heading.current?.focus(); }, [member]);
  const scope = all ? undefined : member;
  return <div className={styles.layout}>
    <section className={styles.card}>{member ? <>
      <div className={styles.selected}><Portrait person={member}/><div>
        <h2 ref={heading} tabIndex={-1}>{member.name}</h2><p>{member.district} · {member.party}</p></div>
        <button type="button" className={styles.change} onClick={() => chooseMember()}>Гишүүн солих</button>
      </div>
      <Ballot key={member.id} member={member} onSaved={() => setRevision(n => n + 1)}/>
    </> : <MemberPicker people={people} focusOnOpen={interacted.current} onPick={chooseMember}/>}</section>
    <section className={styles.card} aria-labelledby="poll-results">
      <h2 id="poll-results">Саналын дүн</h2>
      {member ? <div className={styles.tabs} role="group" aria-label="Саналын дүнгийн хүрээ">
        <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>{member.shortName}</button>
        <button type="button" aria-pressed={all} onClick={() => setAll(true)}>Бүх гишүүн</button>
      </div> : <p className={styles.scopeLabel}>Бүх гишүүний нэгдсэн дүн</p>}
      <Results key={scope?.id ?? 'all'} member={scope} revision={revision}/>
      <div className={styles.related}><Link href="/ranking/"><Icon name="trophy" size={16}/>Түшээ эрэмбэ үзэх</Link></div>
    </section>
  </div>;
}

