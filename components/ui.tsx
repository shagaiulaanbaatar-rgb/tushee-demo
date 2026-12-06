import type { ReactNode } from 'react';
import { participantPortrait } from '@/lib/participant-portraits';
import Link from 'next/link';
import { partyFor, type Member } from '@/lib/data';
import styles from './party.module.css';

const icons: Record<string, ReactNode> = {
  trophy: <><path d="M7 3h10v5a5 5 0 0 1-10 0V3Zm0 2H3v2a4 4 0 0 0 5 4m9-6h4v2a4 4 0 0 1-5 4m-4 2v5m-4 3h8m-6-3h4"/></>,
  feedback: <path d="M20 14a3 3 0 0 1-3 3H9l-5 4V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8ZM8 8h8M8 12h5"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon: <path d="M20.5 14A8.7 8.7 0 0 1 10 3.5 8.7 8.7 0 1 0 20.5 14Z"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/></>,
  scale: <><path d="M12 3v18m-5 0h10M3 7l9-2 9 2M3 7l-2 6h4L3 7Zm18 0-2 6h4l-2-6Z"/></>,
  book: <><path d="M12 6c-3-2-6-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2Zm0 0v15"/></>,
  external: <><path d="M13 5h6v6m0-6-7 7m5 1v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/></>,
  link: <><path d="m10 13 4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 2 1-1a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0" transform="translate(1 0)"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  landmark: <><path d="m3 8 9-5 9 5H3Zm2 3v6m5-6v6m4-6v6m5-6v6M3 20h18"/></>,
  list: <><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  shield: <><path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/></>,
};

export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return <svg className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{icons[name] ?? icons.info}</svg>;
}

export function Brand() {
  return <Link href="/" className="brand" aria-label="түшээ.mn нүүр хуудас">
    <span className="brand-symbol"><Icon name="landmark" size={24}/></span>
    <span>түшээ<span className="brand-domain">.mn</span><small>УИХ-ЫН ХАРААТ БУС ЛАВЛАХ</small></span>
  </Link>;
}

export function Avatar({ member, size = 'md' }: { member: Member; size?: 'sm' | 'md' | 'lg' }) {
  const initials = `${member.name[0]}${member.name.split(' ').at(-1)?.[0] ?? ''}`;
  const portrait = member.portrait ?? participantPortrait(member.shortName);
  return <span className={`avatar avatar-${size}`} aria-hidden="true">
    {portrait ? <img src={portrait.src} alt="" width={128} height={128} loading="lazy"/> : initials}
  </span>;
}

export function Party({ member }: { member: Member }) {
  const party = partyFor(member);
  return <span className={styles.party}>
    {party.emblem && <img className={styles.emblem} src={party.emblem.src} width={38} height={30} alt="" />}
    {party.name}
  </span>;
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return <nav className="breadcrumb" aria-label="Хуудасны зам"><ol>
    <li><Link href="/">Нүүр</Link></li>
    {items.map((item, index) => <li key={`${item.label}-${index}`}>
      <span aria-hidden="true">/</span>{item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
    </li>)}
  </ol></nav>;
}
