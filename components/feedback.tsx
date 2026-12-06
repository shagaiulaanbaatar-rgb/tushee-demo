'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import topics from '@/data/feedback-topics.json';
import { Icon } from './ui';
import styles from './feedback.module.css';

type Row = { member: string; topic: string; total: number };
type Person = { id: string; shortName: string; slug: string };
const question = 'Энэ гишүүнээс ямар ажлын тайлан авахыг хүсэж байна вэ?';

function useResults(member?: string) {
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch('/api/feedback' + (member ? '/' + member : ''), { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!Array.isArray(data.rows)) throw Error();
        if (!controller.signal.aborted) { setRows(data.rows); setStatus('ready'); }
      }).catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [member, attempt]);
  return { rows, status, retry: () => setAttempt(n => n + 1), update: (next: Row[]) => { setRows(next); setStatus('ready'); } };
}

function Breakdown({ rows }: { rows: Row[] }) {
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  return <div className={styles.breakdown}>
    <p className={styles.total}><strong>{total.toLocaleString('mn-MN')}</strong> санал</p>
    <ul>{topics.map(topic => {
      const count = rows.reduce((sum, row) => sum + (row.topic === topic.id ? row.total : 0), 0);
      return <li key={topic.id}><div><span>{topic.label}</span><strong>{count}</strong></div>
        <div className={styles.track} aria-hidden="true"><i style={{ width: total ? (count / total * 100) + '%' : '0%' }}/></div></li>;
    })}</ul>
  </div>;
}

function Results({ data }: { data: ReturnType<typeof useResults> }) {
  if (data.status === 'loading') return <p role="status">Саналын дүнг уншиж байна…</p>;
  if (data.status === 'error') return <div className={styles.error} role="status">Саналын дүнг уншиж чадсангүй. <button type="button" className="button button-text" onClick={data.retry}>Дахин ачаалах</button></div>;
  return <Breakdown rows={data.rows}/>;
}

export function MemberFeedback({ member }: { member: Person }) {
  const data = useResults(member.id);
  const [choice, setChoice] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const key = 'tushee-feedback-' + member.id;
  useEffect(() => {
    try {
      const value = localStorage.getItem(key) ?? '';
      setSaved(value); setChoice(value);
    } catch { /* Storage availability is checked on submit. */ }
    setMessage('');
  }, [key]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!choice || busy) return;
    setBusy(true); setMessage('');
    try {
      let token = localStorage.getItem('tushee-ballot');
      if (!token) { token = crypto.randomUUID(); localStorage.setItem('tushee-ballot', token); }
      const reply = await fetch('/api/feedback/' + member.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: choice, token }),
      });
      if (!reply.ok) throw Error();
      const result = await reply.json();
      data.update(result.rows);
      setSaved(choice);
      setMessage(saved ? 'Таны саналыг шинэчиллээ.' : 'Таны саналыг бүртгэлээ.');
      try { localStorage.setItem(key, choice); } catch { /* The server has already saved this choice. */ }
    } catch { setMessage('Санал хадгалагдсан эсэхийг шалгаж чадсангүй. Хөтчийн санах ой болон сүлжээний холболтоо шалгаад дахин илгээнэ үү.'); }
    finally { setBusy(false); }
  }
  return <section id="feedback" className={styles.panel} aria-labelledby="feedback-title">
    <p className="eyebrow">Демо санал асуулга</p>
    <h2 id="feedback-title">Иргэдийн санал</h2>
    <div className={styles.columns}><form onSubmit={submit}>
      <fieldset disabled={busy}><legend>{question}</legend>
        {topics.map(topic => <label key={topic.id} className={styles.option}>
          <input type="radio" name="topic" value={topic.id} checked={choice === topic.id} onChange={() => { setChoice(topic.id); setMessage(''); }} required/>
          {topic.label}
        </label>)}
      </fieldset>
      <button className="button button-primary" disabled={busy || data.status === 'loading' || !choice || saved === choice}>{busy ? 'Илгээж байна…' : saved ? 'Саналаа шинэчлэх' : 'Санал өгөх'}</button>
      <p className={styles.hint} role="status">{message || (saved ? 'Та санал өгсөн. Сонголтоо өөрчилж болно.' : 'Нэг хөтчөөс гишүүн бүрд нэг санал өгнө.')}</p>
    </form>
    <div className={styles.result}><h3>Саналын дүн</h3><Results data={data}/>
      <Link href="/feedback/">Бүх гишүүний саналын тойм</Link>
    </div></div>
  </section>;
}

export function FeedbackDashboard({ people }: { people: Person[] }) {
  const data = useResults();
  const [selected, setSelected] = useState('');
  const member = people.find(person => person.id === selected);
  const visible = selected ? data.rows.filter(row => row.member === selected) : data.rows;
  return <div className={styles.panel}>
    <div className={styles.filters}><label>Гишүүнээр шүүх<select value={selected} onChange={event => setSelected(event.target.value)}>
      <option value="">Бүх гишүүн</option>{people.map(person => <option value={person.id} key={person.id}>{person.shortName}</option>)}
    </select></label><button type="button" className="button button-secondary" onClick={data.retry}>Дүнг шинэчлэх</button></div>
    <h2>Саналын хуваарилалт</h2>
    <Results data={{ ...data, rows: visible }}/>
    {member ? <Link href={`/members/${member.slug}/#feedback`}>{member.shortName} гишүүнд санал өгөх</Link>
      : <Link href="/members/"><Icon name="users" size={17}/> Гишүүн сонгож санал өгөх</Link>}
  </div>;
}
