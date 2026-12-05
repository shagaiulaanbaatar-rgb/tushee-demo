import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, Party } from '@/components/ui';
import { attendance, bills, formatDate, mandateLabel, sittings, votes, type Member } from '@/lib/data';
import styles from './compare.module.css';

type Sitting = (typeof sittings)[number];
type Vote = (typeof votes)[number];
type AttendanceStatus = (typeof attendance)[number]['status'] | 'unknown';

const attendanceLabels: Record<AttendanceStatus, string> = {
  present: 'Ирсэн', late: 'Хоцорч ирсэн', assignment: 'Томилолттой',
  excused: 'Чөлөөтэй', absent: 'Тасалсан', unknown: 'Бүртгэлгүй',
};

export function AttendanceChart({ people, sessions }: { people: Member[]; sessions: Sitting[] }) {
  return <section className={styles.metric} aria-labelledby="attendance-title">
    <h2 id="attendance-title"><span className={styles.metricIcon}><Icon name="calendar" size={19}/></span>Хуралдааны ирц</h2>
    <p className={styles.definition}>Хамрах хүрээ · {sessions.length} хуралдаан</p>
    <div className={styles.chart}>
      {people.map(person => {
        const entries = sessions.map(session => attendance.find(row => row.memberId === person.id && row.sittingId === session.id));
        const counts = new Map<AttendanceStatus, number>();
        for (const entry of entries) {
          const status = entry?.status ?? 'unknown';
          counts.set(status, (counts.get(status) ?? 0) + 1);
        }
        const segments = (Object.keys(attendanceLabels) as AttendanceStatus[]).filter(status => counts.has(status));
        return <div key={person.id} className={styles.chartRow}>
          <strong>{person.shortName}</strong>
          <div>
            <div className={styles.track} aria-hidden="true">
              {segments.map(status => <span key={status} data-status={status} style={{ flexGrow: counts.get(status) }}/>)}
            </div>
            <ul className={styles.legend}>
              {segments.map(status => <li key={status}><i data-status={status} aria-hidden="true"/>
                {sessions.length === 1 && entries[0] ? entries[0].label : `${attendanceLabels[status]} · ${counts.get(status)}`}
              </li>)}
            </ul>
          </div>
        </div>;
      })}
    </div>
  </section>;
}

function ComparisonTable({ people, rows, label }: { people: Member[]; label: string; rows: { label: ReactNode; key: string; value: (member: Member) => ReactNode }[] }) {
  return <table className={styles.table} aria-label={label}>
    <thead><tr><th scope="col">Үзүүлэлт</th>{people.map(member => <th key={member.id} scope="col">{member.shortName}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row.key}>
      <th scope="row">{row.label}</th>
      {people.map(member => <td key={member.id} data-member={member.shortName}>{row.value(member)}</td>)}
    </tr>)}</tbody>
  </table>;
}

export function VoteComparison({ people, relevantVotes }: { people: Member[]; relevantVotes: Vote[] }) {
  return <section className={styles.metric} aria-labelledby="vote-title">
    <h2 id="vote-title"><span className={styles.metricIcon}><Icon name="check" size={19}/></span>Санал хураалт</h2>
    {relevantVotes.length ? <ComparisonTable label="Гишүүдийн нэрийн санал" people={people} rows={relevantVotes.map(vote => {
      const session = sittings.find(row => row.id === vote.sittingId);
      const bill = bills.find(row => row.id === vote.billId);
      return {
        key: vote.id,
        label: <><Link href={`/bills/${vote.billId}/#${vote.id}`}>{bill?.title ?? vote.title}</Link>
          <small>{vote.label}{session && ` · ${formatDate(session.date)}`}</small></>,
        value: (member: Member) => vote.choices.find(row => row.memberId === member.id)?.label ?? <span className={styles.unavailable}>Бүртгэлгүй</span>,
      };
    })}/> : <p className={styles.unavailable}>Санал хураалтын бүртгэлгүй.</p>}
  </section>;
}

function SponsoredBills({ member }: { member: Member }) {
  const sponsored = bills.filter(bill => bill.participants.some(row => row.memberId === member.id && row.role === 'sponsor'));
  if (!sponsored.length) return <span className={styles.unavailable}>Бүртгэлгүй</span>;
  return <ul className={styles.sponsored}>{sponsored.map(bill => <li key={bill.id}>
    <Link href={`/bills/${bill.id}/`}>{bill.title}</Link>
    <small>{bill.participants.filter(row => row.role === 'sponsor').length > 1 ? 'Хамтарсан санаачилга' : 'Санаачлагч'}
      {bill.stages.some(row => row.status === 'adopted') && ' · Батлагдсан'}</small>
  </li>)}</ul>;
}

export function MemberOverview({ people }: { people: Member[] }) {
  return <section className={styles.metric} aria-labelledby="activity-title">
    <h2 id="activity-title"><span className={styles.metricIcon}><Icon name="users" size={19}/></span>Гишүүдийн мэдээлэл</h2>
    <ComparisonTable people={people} label="Гишүүдийн мэдээллийн харьцуулалт" rows={[
      { key: 'party', label: 'Нэр дэвшүүлсэн нам', value: member => <Party member={member}/> },
      { key: 'seat', label: 'Сонгогдсон хэлбэр', value: mandateLabel },
      ...(people.some(member => member.committee) ? [{ key: 'committee', label: 'Байнгын хороо', value: (member: Member) => member.committee?.title ?? 'Бүртгэлгүй' }] : []),
      { key: 'bills', label: 'Санаачилсан төслийн бүртгэл', value: member => <SponsoredBills member={member}/> },
      { key: 'platform', label: 'Мөрийн хөтөлбөр', value: member => <Link href={`/members/${member.slug}/#platform`}>Хөтөлбөр үзэх<span className="sr-only"> · {member.shortName}</span></Link> },
    ]}/>
  </section>;
}
