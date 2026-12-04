'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Avatar, Icon, Party, ShareButton, SourceButton } from '@/components/ui';
import { attendance, bills, formatDate, mandateLabel, members, sittings, sourceFor, term, votes, type Member } from '@/lib/data';
import styles from './compare.module.css';

type Sitting = (typeof sittings)[number];
type Vote = (typeof votes)[number];
const sortedMembers = [...members].sort((a, b) => a.name.localeCompare(b.name, 'mn'));
const initialLeft = members.find(({ id }) => id === 'mp-001') ?? sortedMembers[0];
const initialRight = members.find(({ id }) => id === 'mp-010') ?? sortedMembers[1];

function Metric({ title, icon, description, people, render }: {
  title: string; icon: string; description?: ReactNode; people: Member[]; render: (member: Member) => ReactNode;
}) {
  return <section className={styles.metric}>
    <h2><span className={styles.metricIcon}><Icon name={icon} size={19}/></span>{title}</h2>
    {description && <div className={styles.definition}>{description}</div>}
    <dl className={styles.values}>
      {people.map(member => <div key={member.id}>
        <dt>{member.shortName}</dt>
        <dd>{render(member)}</dd>
      </div>)}
    </dl>
  </section>;
}

function comparisonUrl(left: string, right: string, session: string, vote?: string) {
  const params = new URLSearchParams({ left, right, session });
  if (vote) params.set('vote', vote);
  return `${window.location.pathname}?${params.toString()}`;
}

function CompareControls({ left, right, sitting, vote, warning }: {
  left: Member; right: Member; sitting: Sitting; vote?: Vote; warning?: string;
}) {
  const [sessionId, setSessionId] = useState(sitting.id);
  const [formError, setFormError] = useState('');
  const voteOptions = votes.filter(entry => entry.sittingId === sessionId);
  const currentVote = sessionId === sitting.id ? vote : voteOptions[0];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextLeft = String(form.get('left') ?? '');
    const nextRight = String(form.get('right') ?? '');
    if (nextLeft === nextRight) {
      setFormError('Хоёр өөр гишүүн сонгоно уу.');
      event.currentTarget.querySelector<HTMLSelectElement>('#compare-right')?.focus();
      return;
    }
    const nextVoteId = String(form.get('vote') ?? currentVote?.id ?? '');
    setFormError('');
    const url = comparisonUrl(nextLeft, nextRight, sessionId, nextVoteId);
    if (url !== window.location.pathname + window.location.search) window.history.pushState(null, '', url);
    document.getElementById('compare-results')?.focus();
  }

  return <form className={styles.controls} onSubmit={submit}>
    <div className={styles.fields}>
      {[{ key: 'left', title: 'Эхний гишүүн', member: left }, { key: 'right', title: 'Хоёр дахь гишүүн', member: right }].map(({ key, title, member }) => <div className={styles.field} key={key}>
        <label htmlFor={`compare-${key}`}>{title}</label>
        <select id={`compare-${key}`} name={key} defaultValue={member.id} onChange={() => setFormError('')} aria-invalid={key === 'right' && Boolean(formError)} aria-describedby={key === 'right' && formError ? 'compare-error' : undefined}>
          {sortedMembers.map(option => <option key={option.id} value={option.id}>{option.shortName} · {option.name}</option>)}
        </select>
      </div>)}
      <div className={styles.field}>
        <label htmlFor="compare-session">Хуралдааны огноо</label>
        <select id="compare-session" name="session" value={sessionId} onChange={event => setSessionId(event.target.value)}>
          {sittings.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
        </select>
      </div>
      {voteOptions.length > 1 && <div className={styles.field}>
        <label htmlFor="compare-vote">Санал хураалт</label>
        <select id="compare-vote" name="vote" defaultValue={currentVote?.id} key={sessionId}>
          {voteOptions.map(entry => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </div>}
      <button type="submit" className="button button-primary"><Icon name="scale" size={18}/>Харьцуулах</button>
    </div>
    {formError && <p className={styles.error} role="alert" id="compare-error">{formError}</p>}
    {warning && <p className={styles.warning} role="status"><Icon name="info" size={17}/>{warning}</p>}
  </form>;
}

export default function CompareView() {
  const params = useSearchParams();
  const leftParam = params.get('left');
  const rightParam = params.get('right');
  const sessionParam = params.get('session');
  const voteParam = params.get('vote');
  const requestedLeft = members.find(({ id }) => id === leftParam);
  const requestedRight = members.find(({ id }) => id === rightParam);
  const requestedSitting = sittings.find(({ id }) => id === sessionParam);
  const left = requestedLeft ?? initialLeft;
  const right = requestedRight && requestedRight.id !== left?.id ? requestedRight
    : initialRight?.id !== left?.id ? initialRight : initialLeft;
  const sitting = requestedSitting ?? sittings[0];
  const sameSittingVotes = votes.filter(({ sittingId }) => sittingId === sitting?.id);
  const requestedVote = sameSittingVotes.find(({ id }) => id === voteParam);
  const vote = requestedVote ?? sameSittingVotes[0];
  const invalidMember = Boolean((leftParam && !requestedLeft) || (rightParam && !requestedRight));
  const identical = Boolean(leftParam && leftParam === rightParam);
  const invalidTime = Boolean((sessionParam && !requestedSitting) || (voteParam && !requestedVote));
  const invalidQuery = invalidMember || identical || invalidTime;
  const needsCanonicalUrl = !leftParam || !rightParam || !sessionParam || (vote && !voteParam);

  useEffect(() => {
    if (left && right && sitting && needsCanonicalUrl && !invalidQuery) {
      window.history.replaceState(null, '', comparisonUrl(left.id, right.id, sitting.id, vote?.id));
    }
  }, [left, right, sitting, vote, needsCanonicalUrl, invalidQuery]);

  if (!left || !right || !sitting) return <p className={styles.definition}>Харьцуулах мэдээлэл цуглуулаагүй.</p>;

  const people = [left, right];
  const observed = attendance.filter(({ sittingId }) => sitting.id === sittingId);
  const partial = sitting.coverage === 'partial';
  const warning = identical ? 'Холбоосод нэг гишүүнийг хоёр удаа сонгосон байна. Хоёр өөр гишүүн сонгоно уу.'
    : invalidQuery ? 'Холбоосын зарим мэдээлэл олдсонгүй. Сонголтоо шалгаад дахин харьцуулна уу.' : undefined;

  return <>
    <CompareControls key={params.toString()} left={left} right={right} sitting={sitting} vote={vote} warning={warning}/>

    <section className={styles.summary} aria-labelledby="compare-results">
      <div className={styles.summaryHead}>
        <div>
          <h2 id="compare-results" tabIndex={-1}>Харьцуулалтын дүн</h2>
          <p><Icon name="calendar" size={17}/><time dateTime={sitting.date}>{formatDate(sitting.date)}</time></p>
        </div>
        {!invalidQuery && <ShareButton label="Харьцуулалтын холбоос хуулах"/>}
      </div>
      <div className={styles.people}>
        {people.map(member => <Link className={styles.person} href={`/members/${member.slug}/`} key={member.id}>
          <Avatar member={member} size="sm"/>
          <div><strong>{member.shortName}</strong><span>{mandateLabel(member)}</span></div>
        </Link>)}
      </div>
      {partial && <p className={styles.coverage}><Icon name="info" size={18}/><span>Энэ хуралдааны зарим мэдээлэл бүртгэгдээгүй. Баримт байгаа үзүүлэлтийг доор харуулав.</span></p>}
    </section>

    <Metric title="Хуралдааны ирц" icon="calendar" people={people} description={
      <div className={styles.inlineActions}><SourceButton source={sourceFor(sitting.sourceId)} eventDate={sitting.date} label="Хуралдааны эх сурвалж"/></div>
    } render={member => {
      const records = observed.filter(entry => entry.memberId === member.id);
      if (!records.length) return <p className={styles.unavailable}>Ирцийн мэдээлэл олдсонгүй.</p>;
      const present = Number(records.some(({ status }) => status === 'present' || status === 'late'));
      return <>
        <p><strong className={styles.valueNumber}>{present}/{sitting.eligible}</strong> хуралдаанд ирсэн</p>
        {records.map(record => <div className={styles.observation} key={`${record.status}-${record.sourceId}`}>
          <p>{record.label}</p><SourceButton source={sourceFor(record.sourceId)} eventDate={sitting.date}/>
        </div>)}
      </>;
    }}/>

    <Metric title="Санал хураалт" icon="check" people={people} description={vote ? <>
      <p>{vote.title}</p>
      <div className={styles.inlineActions}>
        <Link href={`/bills/${vote.billId}/#${vote.id}`}>Санал хураалтын бүртгэл</Link>
        <SourceButton source={sourceFor(vote.sourceId)} eventDate={sitting.date}/>
      </div>
    </> : 'Сонгосон хуралдааны санал хураалтын бүртгэл олдсонгүй.'} render={member => {
      const choice = vote?.choices.find(entry => entry.memberId === member.id);
      return choice ? <><p><strong>{choice.label}</strong></p><SourceButton source={sourceFor(choice.sourceId)} eventDate={sitting.date}/></> : <p className={styles.unavailable}>Тухайн гишүүний саналын мэдээлэл олдсонгүй.</p>;
    }}/>

    <Metric title="Сонгогдсон хэлбэр" icon="users" description={`${term} оны бүрэн эрх`} people={people} render={member => <>
      <p><strong>{mandateLabel(member)}</strong></p><div><Party member={member}/></div>
      <SourceButton source={sourceFor(member.sourceId)} eventDate="2024-06-28"/>
    </>}/>

    <Metric title="Санаачилсан төсөл" icon="file" people={people} description="Түшээ.mn-д бүртгэгдсэн төслүүдийн мэдээлэл." render={member => {
      const sponsored = bills.filter(bill => bill.participants.some(({ memberId, role }) => memberId === member.id && role === 'sponsor'));
      const adopted = sponsored.filter(bill => bill.stages.some(({ status }) => status === 'adopted'));
      const joint = sponsored.filter(bill => bill.participants.filter(({ role }) => role === 'sponsor').length > 1);
      if (!sponsored.length) return <p className={styles.unavailable}>Санаачилсан төслийн бүртгэл олдсонгүй.</p>;
      return <>
        <p><strong className={styles.valueNumber}>{sponsored.length}</strong> төсөл бүртгэгдсэн</p>
        {joint.length > 0 && <p>{joint.length} төслийг хамтран санаачилсан.</p>}
        <p>{adopted.length ? `${adopted.length} төсөл батлагдсан.` : 'Батлагдсан төслийн бүртгэл олдсонгүй.'}</p>
        {sponsored.map(bill => <Link key={bill.id} href={`/bills/${bill.id}/`}>{bill.title}</Link>)}
      </>;
    }}/>
  </>;
}
