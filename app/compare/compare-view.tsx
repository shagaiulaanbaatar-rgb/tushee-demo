'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Party, ShareButton, SourceButton } from '@/components/ui'
import { attendance, bills, formatDate, mandateLabel, members, sittings, sourceFor, term, votes } from '@/lib/data'
import styles from './detail.module.css'

type Member = (typeof members)[number]
const sortedMembers = [...members].sort((a, b) => a.name.localeCompare(b.name, 'mn'))
const initialLeft = members.find(({ id }) => id === 'mp-001') ?? sortedMembers[0]
const initialRight = members.find(({ id }) => id === 'mp-010') ?? sortedMembers[1]

function Metric({ title, description, people, render }: {
  title: string, description?: ReactNode, people: Member[], render: (member: Member) => ReactNode,
}) {
  return (
    <section className={styles.compareMetric}>
      <h2>{title}</h2>
      {description && <div className={styles.definition}>{description}</div>}
      <dl className={styles.compareValues}>
        {people.map((member) => (
          <div key={member.id}>
            <dt><Link href={`/members/${member.slug}`}>{member.shortName}</Link></dt>
            <dd>{render(member)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function comparisonUrl(left: string, right: string, session: string, vote?: string) {
  const params = new URLSearchParams({ left, right, session })
  if (vote) params.set('vote', vote)
  return `${window.location.pathname}?${params.toString()}`
}

export default function CompareView() {
  const params = useSearchParams()
  const [formError, setFormError] = useState('')
  const leftParam = params.get('left')
  const rightParam = params.get('right')
  const sessionParam = params.get('session')
  const voteParam = params.get('vote')
  const requestedLeft = members.find(({ id }) => id === leftParam)
  const requestedRight = members.find(({ id }) => id === rightParam)
  const requestedSitting = sittings.find(({ id }) => id === sessionParam)
  const left = requestedLeft ?? initialLeft
  const right = requestedRight && requestedRight.id !== left?.id ? requestedRight
    : initialRight?.id !== left?.id ? initialRight : initialLeft
  const sitting = requestedSitting ?? sittings[0]
  const sameSittingVotes = votes.filter(({ sittingId }) => sittingId === sitting?.id)
  const requestedVote = sameSittingVotes.find(({ id }) => id === voteParam)
  const vote = requestedVote ?? sameSittingVotes[0]
  const invalidMember = Boolean((leftParam && !requestedLeft) || (rightParam && !requestedRight))
  const identical = Boolean(leftParam && leftParam === rightParam)
  const invalidTime = Boolean((sessionParam && !requestedSitting) || (voteParam && !requestedVote))
  const invalidQuery = invalidMember || identical || invalidTime
  const needsCanonicalUrl = !leftParam || !rightParam || !sessionParam || (vote && !voteParam)

  useEffect(() => {
    if (left && right && sitting && needsCanonicalUrl && !invalidQuery) {
      window.history.replaceState(null, '', comparisonUrl(left.id, right.id, sitting.id, vote?.id))
    }
  }, [left, right, sitting, vote, needsCanonicalUrl, invalidQuery])

  if (!left || !right || !sitting) return <p className={styles.missing}>Харьцуулах мэдээлэл цуглуулаагүй.</p>

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nextLeft = String(form.get('left') ?? '')
    const nextRight = String(form.get('right') ?? '')
    const nextSession = String(form.get('session') ?? '')
    if (nextLeft === nextRight) {
      setFormError('Хоёр өөр гишүүн сонгоно уу.')
      return
    }
    const nextVote = nextSession === sitting.id ? vote : votes.find(({ sittingId }) => sittingId === nextSession)
    setFormError('')
    window.history.pushState(null, '', comparisonUrl(nextLeft, nextRight, nextSession, nextVote?.id))
  }

  const people = [left, right]
  const observed = attendance.filter(({ sittingId }) => sitting.id === sittingId)
  const partial = sitting.coverage === 'partial'
  const billWindow = `${term} оны бүрэн эрхийн хугацаанд хамрагдсан эх сурвалжийн хүрээнд.`

  return (
    <>
      <div className={styles.panel}>
        <form className={styles.compareControls} onSubmit={submit} key={params.toString()}>
          <label>
            Эхний гишүүн
            <select name="left" defaultValue={left.id}>
              {sortedMembers.map((member) => <option key={member.id} value={member.id}>{member.shortName} · {member.name}</option>)}
            </select>
          </label>
          <label>
            Хоёр дахь гишүүн
            <select name="right" defaultValue={right.id}>
              {sortedMembers.map((member) => <option key={member.id} value={member.id}>{member.shortName} · {member.name}</option>)}
            </select>
          </label>
          <label>
            Хуралдаан
            <select name="session" defaultValue={sitting.id}>
              {sittings.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
            </select>
          </label>
          <button type="submit" className="button button-primary">Харьцуулах</button>
        </form>
        {formError && <p className={styles.error} role="alert">{formError}</p>}
        {invalidQuery && (
          <p className={styles.error} role="alert">
            {identical ? 'Холбоосод нэг гишүүнийг хоёр удаа сонгосон байна.' : 'Холбоосын зарим бүртгэл олдсонгүй.'} Сонголтоо шалгаад дахин харьцуулна уу.
          </p>
        )}
      </div>

      <div className={styles.compareToolbar}>
        <div>
          <span className={styles.pill}>{partial ? 'Хэсэгчилсэн хамралт' : 'Бүрэн хамралт'}</span>
          <p className={styles.meta}>{formatDate(sitting.date)}{sitting.sessionLabel && ` · ${sitting.sessionLabel}`}</p>
        </div>
        <ShareButton label="Харьцуулалтын холбоос хуулах" />
      </div>

      <Metric title="Сонгогдсон хэлбэр" description={term} people={people} render={(member) => (
        <><p><strong>{mandateLabel(member)}</strong></p><Party member={member} /><SourceButton source={sourceFor(member.sourceId)} eventDate="2024-06-28" /></>
      )} />

      <Metric title="Нэгдсэн хуралдааны ирц" people={people} description={
        <>
          {sitting.label}. Хуваарьт хуралдаан: {sitting.eligible}.
          {partial && ' Хэсэгчилсэн бүртгэл тул хугацааны нийт ирцийн хувийг гаргаагүй.'}
          <div className={styles.actions}><SourceButton source={sourceFor(sitting.sourceId)} eventDate={sitting.date} label="Хуралдааны эх сурвалж" /></div>
        </>
      } render={(member) => {
        const records = observed.filter((entry) => entry.memberId === member.id)
        if (!records.length) return <p>Ирцийн ажиглалт цуглуулаагүй.</p>
        const present = Number(records.some(({ status }) => status === 'present' || status === 'late'))
        return (
          <>
            <p><strong>{present} / {sitting.eligible}</strong> · Ирсэн / хамруулсан хуралдаан</p>
            {records.map((record) => (
              <div key={`${record.status}-${record.sourceId}`}>
                <p>{record.label}</p>
                <SourceButton source={sourceFor(record.sourceId)} eventDate={sitting.date} />
              </div>
            ))}
          </>
        )
      }} />

      <Metric title="Нэг санал хураалтын нэрийн санал" people={people} description={vote ? (
        <>
          <p className={styles.intro}>{vote.label} · {vote.title}</p>
          <div className={styles.actions}>
            <Link href={`/bills/${vote.billId}/#${vote.id}`} className={styles.textLink}>Санал хураалтын бүртгэл</Link>
            <SourceButton source={sourceFor(vote.sourceId)} eventDate={sitting.date} />
          </div>
        </>
      ) : 'Сонгосон хуралдааны нэрийн саналын мэдээлэл цуглуулаагүй.'} render={(member) => {
        const choice = vote?.choices.find((entry) => entry.memberId === member.id)
        return choice ? <><p><strong>{choice.label}</strong></p><SourceButton source={sourceFor(choice.sourceId)} eventDate={sitting.date} /></> : <p>Мэдээлэл цуглуулаагүй</p>
      }} />

      <Metric title="Демод багтсан төсөл" people={people} description={billWindow} render={(member) => {
        const sponsored = bills.filter((bill) => bill.participants.some(({ memberId, role }) => memberId === member.id && role === 'sponsor'))
        const adopted = sponsored.filter((bill) => bill.stages.some(({ status }) => status === 'adopted'))
        const joint = sponsored.filter((bill) => bill.participants.filter(({ role }) => role === 'sponsor').length > 1)
        if (!sponsored.length) return <p>Баталгаажсан санаачлагчийн мэдээлэл цуглуулаагүй.</p>
        return (
          <>
            <p><strong>{sponsored.length}</strong> · Баталгаажсан санаачилга</p>
            {joint.length > 0 && <p>{joint.length} нь хамтран санаачилсан төсөл.</p>}
            <p>{adopted.length ? `${adopted.length} · Батлагдсан` : 'Батлагдсан төсөл энэ хамралтад бүртгэгдээгүй.'}</p>
            {sponsored.map((bill) => <Link key={bill.id} href={`/bills/${bill.id}`} className={styles.textLink}>{bill.title}</Link>)}
          </>
        )
      }} />
    </>
  )
}
