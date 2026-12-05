'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Avatar, Icon } from '@/components/ui';
import { formatDate, mandateLabel, members, sittings, votes, type Member } from '@/lib/data';
import { AttendanceChart, MemberOverview, VoteComparison } from './comparison-sections';
import styles from './compare.module.css';

type Vote = (typeof votes)[number];
const sortedMembers = [...members].sort((a, b) => a.name.localeCompare(b.name, 'mn'));
const initialLeft = members.find(({ id }) => id === 'mp-001') ?? sortedMembers[0];
const initialRight = members.find(({ id }) => id === 'mp-010') ?? sortedMembers[1];

function comparisonUrl(left: string, right: string, session: string, vote?: string) {
  const params = new URLSearchParams({ left, right, session });
  if (vote) params.set('vote', vote);
  return `${window.location.pathname}?${params.toString()}`;
}

function CompareControls({ left, right, period, vote, warning }: {
  left: Member; right: Member; period: string; vote?: Vote; warning?: string;
}) {
  const [sessionId, setSessionId] = useState(period);
  const [formError, setFormError] = useState('');
  const voteOptions = votes.filter(entry => entry.sittingId === sessionId);
  const currentVote = sessionId === period ? vote : voteOptions[0];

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
        <label htmlFor="compare-session">Харьцуулах хугацаа</label>
        <select id="compare-session" name="session" value={sessionId} onChange={event => setSessionId(event.target.value)}>
          <option value="all">Бүх бүртгэл</option>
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
  const period = requestedSitting?.id ?? 'all';
  const sameSittingVotes = votes.filter(({ sittingId }) => sittingId === period);
  const requestedVote = sameSittingVotes.find(({ id }) => id === voteParam);
  const vote = requestedVote ?? sameSittingVotes[0];
  const invalidMember = Boolean((leftParam && !requestedLeft) || (rightParam && !requestedRight));
  const identical = Boolean(leftParam && leftParam === rightParam);
  const invalidTime = Boolean((sessionParam && sessionParam !== 'all' && !requestedSitting) || (voteParam && !requestedVote));
  const invalidQuery = invalidMember || identical || invalidTime;
  const needsCanonicalUrl = !leftParam || !rightParam || !sessionParam || (vote && !voteParam);

  useEffect(() => {
    if (left && right && needsCanonicalUrl && !invalidQuery) {
      window.history.replaceState(null, '', comparisonUrl(left.id, right.id, period, vote?.id));
    }
  }, [left, right, period, vote, needsCanonicalUrl, invalidQuery]);

  if (!left || !right) return <p className={styles.definition}>Харьцуулах мэдээлэл цуглуулаагүй.</p>;

  const people = [left, right];
  const warning = identical ? 'Холбоосод нэг гишүүнийг хоёр удаа сонгосон байна. Хоёр өөр гишүүн сонгоно уу.'
    : invalidQuery ? 'Холбоосын зарим мэдээлэл олдсонгүй. Сонголтоо шалгаад дахин харьцуулна уу.' : undefined;

  return <>
    <CompareControls key={params.toString()} left={left} right={right} period={period} vote={vote} warning={warning}/>

    <section className={styles.summary} aria-labelledby="compare-results">
      <div className={styles.summaryHead}>
        <div>
          <h2 id="compare-results" tabIndex={-1}>{requestedSitting ? 'Хуралдааны харьцуулалт' : 'Ерөнхий харьцуулалт'}</h2>
          <p><Icon name="calendar" size={17}/>{requestedSitting ? <time dateTime={requestedSitting.date}>{formatDate(requestedSitting.date)}</time> : `Бүртгэгдсэн ${sittings.length} хуралдаан · ${votes.length} санал хураалт`}</p>
        </div>
      </div>
      <div className={styles.people}>
        {people.map(member => <Link className={styles.person} href={`/members/${member.slug}/`} key={member.id}>
          <Avatar member={member} size="sm"/>
          <div><strong>{member.shortName}</strong><span>{mandateLabel(member)}</span></div>
        </Link>)}
      </div>
    </section>

    <AttendanceChart people={people} sessions={requestedSitting ? [requestedSitting] : sittings}/>
    <VoteComparison people={people} relevantVotes={requestedSitting ? (vote ? [vote] : []) : votes}/>
    {!requestedSitting && <MemberOverview people={people}/>}
  </>;
}
