'use client';

import { useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui';
import { parties, places } from '@/lib/data';
import { criteria, quarters, rankQuarter, type AreaKind, type Standing } from '@/lib/quarterly-ranking';
import styles from './ranking.module.css';

function geography(row: Standing) {
  const suffix = row.areas[0].type === 'district' ? 'дүүрэг' : 'аймаг';
  return row.areas.map(area => area.name.replace(' ' + suffix, '')).join(', ') + ' ' + suffix;
}

function MemberName({ row }: { row: Standing }) {
  const member = row.member;
  return member.slug
    ? <Link href={`/members/${member.slug}/`}>{member.name}</Link>
    : <a href={`https://old.parliament.mn/cv/${member.id}/`}>{member.name}</a>;
}

function Runner({ row, second, leader }: { row: Standing; second: boolean; leader: number }) {
  return <article className={styles.runner}>
    <img src={row.member.portrait} width="70" height="84" alt=""/>
    <div><span className={styles.placing}>{second ? 'Дэд байр' : 'Гутгаар байр'}</span>
      <h3><MemberName row={row}/></h3><small>{geography(row)}</small></div>
    <div className={styles.runnerScore}><strong>{row.total.toFixed(1)}</strong>
      <small>{leader === row.total ? 'Оноо тэнцсэн' : `Тэргүүлэгчээс −${(leader - row.total).toFixed(1)}`}</small></div>
  </article>;
}

export function RankingBoard() {
  const [kind, setKind] = useState<AreaKind>('district');
  const [placeId, setPlaceId] = useState('');
  const [quarter, setQuarter] = useState<(typeof quarters)[number]>(quarters[0]);
  const spotlight = useRef<HTMLElement>(null);
  const areas = places.filter(p => p.type === kind).sort((a, b) => a.name.localeCompare(b.name, 'mn'));
  const rankings = rankQuarter(quarter.id, kind, placeId);
  const first = rankings[0];
  const location = areas.find(area => area.id === placeId);
  const scopeTitle = location ? location.name : kind === 'district' ? 'Нийслэл' : '21 аймаг';
  const title = location ? 'Улирлын шилдэг түшээ' : kind === 'district' ? 'Нийслэлийн улирлын шилдэг түшээ' : 'Аймгуудын улирлын шилдэг түшээ';
  const territory = kind === 'district' ? 'Дүүрэг' : 'Аймаг';
  const party = parties.find(p => p.id === first.member.partyId);
  const highlights = [
    { value: `${first.attendance}%`, label: 'Хуралдааны ирц', icon: 'calendar' },
    { value: first.passed, label: 'Батлагдсан төсөл', icon: 'file' },
    { value: first.completed, label: 'Ашиглалтад орсон ажил', icon: 'landmark' },
  ];
  function changeScope(next: AreaKind) {
    if (kind !== next) { setKind(next); setPlaceId(''); }
  }
  return <>
    <header className={styles.header}>
      <div><h1>Түшээ эрэмбэ</h1><p>Сонгогдсон гишүүдийн гурван сарын ажлыг таван шалгуураар харьцуулаарай.</p></div>
      <a className={styles.feedback} href="#archive-title"><Icon name="clock" size={17}/>Өмнөх улирлууд</a>
    </header>

    <div className={styles.filters}>
      <div className={styles.scope} role="group" aria-label="Нутаг дэвсгэр">
        <button type="button" aria-pressed={kind === 'district'} onClick={() => changeScope('district')}><Icon name="landmark" size={17}/>Нийслэл</button>
        <button type="button" aria-pressed={kind === 'aimag'} onClick={() => changeScope('aimag')}><Icon name="pin" size={17}/>Аймгууд</button>
      </div>
      <label>{territory}<select value={placeId} onChange={e => setPlaceId(e.target.value)}>
        <option value="">Бүх {kind === 'district' ? '9 дүүрэг' : '21 аймаг'}</option>
        {areas.map(area => <option value={area.id} key={area.id}>{area.name}</option>)}
      </select></label>
      <label>Улирал<select value={quarter.id} onChange={e => setQuarter(quarters.find(q => q.id === e.target.value)!)}>
        {quarters.map(q => <option key={q.id} value={q.id}>{q.label.replace(' оны ', ' · ').replace(' улирал', '')}</option>)}
      </select></label>
    </div>

    <p className="sr-only" role="status">{scopeTitle} · {quarter.label} · {rankings.length} гишүүнээс {first.member.name} тэргүүлэв.</p>
    <section className={styles.hero} aria-labelledby="quarter-winner" ref={spotlight} tabIndex={-1}>
      <div className={styles.heroTop}><span><Icon name="trophy" size={18}/>{location ? location.name + ' · ' : ''}{title}</span>
        <small title="Оноо болон амжилтыг демод зориулан загварчилсан.">Жишээ өгөгдөл</small></div>
      <div className={styles.winner}>
        <div className={styles.portrait}><img src={first.member.portrait} alt="" width="150" height="180"/></div>
        <div className={styles.identity}><p>{quarter.label} <span>·</span> {quarter.dates}</p>
          <h2 id="quarter-winner"><MemberName row={first}/></h2>
          <div><Icon name="pin" size={16}/><span>{geography(first)}</span></div>
          <div>{party?.emblem && <img src={party.emblem.src} width="21" height="19" alt=""/>}{party?.name}</div>
        </div>
        <div className={styles.score} style={{'--score': `${first.total}%`} as CSSProperties}>
          <div><small>Нийт оноо</small><strong>{first.total.toFixed(1)}</strong><span>/ 100</span></div>
        </div>
      </div>
      <ul className={styles.highlights} aria-label="Улирлын онцлох гурван үзүүлэлт">
        {highlights.map(item => <li key={item.label}><Icon name={item.icon} size={19}/><div><strong>{item.value}</strong><span>{item.label}</span></div></li>)}
      </ul>
    </section>
    <section aria-label="Тэргүүний бусад байр" className={styles.runners}>
      {rankings.slice(1, 3).map((row, i) => <Runner key={row.member.id} row={row} second={i === 0} leader={first.total}/>)}
    </section>

    <div className={styles.lower}>
      <section className={styles.panel} aria-labelledby="points-title">
        <h2 id="points-title">Онооны задаргаа</h2><p>{first.member.shortName} · {quarter.label}</p>
        <ul className={styles.bars}>{criteria.map((criterion, i) => <li key={criterion.title}>
          <div><span>{criterion.title}</span><b>{first.points[i]} <small>/ {criterion.max}</small></b></div>
          <div className={styles.track}><span style={{width: `${100 * first.points[i] / criterion.max}%`}}/></div>
        </li>)}</ul>
        <details className={styles.method}><summary>Оноог хэрхэн тооцсон бэ?</summary>
          <p>2024 онд тойргоос сонгогдсон 78 гишүүнийг хамруулав. Улирал бүрийн ажлын үзүүлэлт, иргэдийн үнэлгээ нь зохиомол жишээ юм.</p>
          <ul>{criteria.map(c => <li key={c.title}><strong>{c.title} · {c.max}%</strong><p>{c.rule}</p></li>)}</ul>
          <p>Шалгуур бүрийг жинд нь багтааж, аравны нарийвчлалтайгаар нэмж тооцно. Нийт оноо тэнцвэл санаачилгын оноо, дараа нь нэрийн дарааллаар эрэмбэлнэ.</p>
          <a href="https://parliament.mn/files/49bad383209e489d9d7030bed938a731/?d=1#page=22">2024 оны сонгогдсон гишүүдийн бүртгэл</a>
        </details>
      </section>
      <section className={styles.panel} aria-labelledby="archive-title">
        <h2 id="archive-title">Өмнөх улирлын түүх</h2><p>{scopeTitle} · Улирлын тэргүүн байр</p>
        <ul className={styles.archive}>{quarters.slice(1).map(q => {
          const winner = rankQuarter(q.id, kind, placeId)[0];
          return <li key={q.id}><button type="button" aria-label={`${q.label} · ${winner.member.name} · Дүнг үзэх`}
            aria-pressed={q.id === quarter.id} onClick={() => { setQuarter(q); spotlight.current?.focus(); }}>
            <img src={winner.member.portrait} width="42" height="48" alt=""/>
            <span><small>{q.label}</small><strong>{winner.member.shortName}</strong><small>{geography(winner)}</small></span>
            <b>{winner.total.toFixed(1)}</b>
          </button></li>;
        })}</ul>
      </section>
    </div>
  </>;
}
