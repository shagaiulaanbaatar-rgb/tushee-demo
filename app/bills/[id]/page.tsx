import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb, Icon } from '@/components/ui'
import { bills, declarations, formatDate, members, sittings, sourceFor, sources, votes } from '@/lib/data'
import { participantPortrait } from '@/lib/participant-portraits'
import styles from '../../compare/detail.module.css'
import people from './participants.module.css'

export function generateStaticParams() {
  return bills.map(({ id }) => ({ id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return { title: bills.find((entry) => entry.id === id)?.title ?? 'Хуулийн бүртгэл олдсонгүй' }
}

export default async function BillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const bill = bills.find((entry) => entry.id === id)
  if (!bill) notFound()

  const stages = [...bill.stages].sort((a, b) => a.date.localeCompare(b.date))
  const latest = stages.at(-1)
  const billVotes = votes.filter((entry) => entry.billId === bill.id)
  const disclosureRegistry = sources.find(({ id }) => id === 'src-iaac-public')

  return (
    <div className={styles.page}>
      <Breadcrumb items={[{ label: 'Хууль, төсөл', href: '/bills/' }, { label: bill.title }]} />
      <header className={styles.hero}>
        <div className={styles.meta}>
          <Icon name="file" size={17} />
          <p className={styles.kicker}>Хуулийн бүртгэл</p>
          {latest && <span className={styles.pill}>{latest.label}</span>}
        </div>
        <h1 className={styles.heroTitle}>{bill.title}</h1>
        <p className={styles.heroCopy}>{bill.summary}</p>
      </header>

      <div className={`${styles.bodyGrid} ${styles.asideGrid}`}>
        <div className={styles.stack}>
          <section className={styles.section} aria-labelledby="bill-stages">
            <h2 id="bill-stages">Хэлэлцүүлгийн явц</h2>
            {stages.length ? (
              <ol className={styles.timeline}>
                {stages.map((stage) => (
                  <li key={`${stage.date}-${stage.status}-${stage.sourceId}`}>
                    <time dateTime={stage.date}>{formatDate(stage.date)}</time>
                    <div>
                      <h3>{stage.label}</h3>
                      {stage.description && <p className={styles.eventDescription}>{stage.description}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            ) : <p className={styles.missing}>Мэдээлэл цуглуулаагүй.</p>}
          </section>

          <section className={styles.section} aria-labelledby="bill-people">
            <h2 id="bill-people">Оролцогчид ба үүрэг</h2>
            {bill.participants.length ? (
              <ul className={people.list}>
                {bill.participants.map((participant) => {
                  const member = members.find(({ id }) => id === participant.memberId)
                  const portrait = participantPortrait(participant.name) ?? member?.portrait
                  const date = participant.date ?? stages.find(({ sourceId }) => sourceId === participant.sourceId)?.date
                  const disclosures = declarations.filter(({ memberId }) => memberId === member?.id).sort((a, b) => b.year - a.year)
                  const disclosure = disclosures.find(({ year }) => year.toString() === date?.slice(0, 4)) ?? disclosures[0]
                  const disclosureAnchor = disclosure ? `declaration-${disclosure.year}` : 'declaration'
                  const disclosureSource = participant.declarationSourceId ? sourceFor(participant.declarationSourceId) : disclosureRegistry
                  return (
                    <li className={people.row} key={`${participant.name}-${participant.role}`}>
                      {portrait ? (
                        <img className={people.portrait} src={portrait.src} width={150} height={200} loading="lazy" alt="" />
                      ) : (
                        <span className={people.institution} aria-hidden="true">
                          <Icon name={participant.name === 'Монгол Улсын Засгийн газар' ? 'landmark' : 'users'} size={26} />
                        </span>
                      )}
                      <div className={people.body}>
                        <h3>{member ? <Link href={`/members/${member.slug}/`}>{participant.name}</Link> : participant.name}</h3>
                        <div className={people.role}>{participant.label}{date && <> · <time dateTime={date}>{formatDate(date)}</time></>}</div>
                        {member && participant.role !== 'recipient' && (
                          <Link className={people.action} href={`/members/${member.slug}/#${disclosureAnchor}`}>
                            {participant.role === 'sponsor' ? 'Санаачлагчийн ХОМ үзэх' : 'Мэдүүлгийн бүртгэл үзэх'}
                          </Link>
                        )}
                        {!member && participant.role === 'sponsor' && bill.declarationGap && (
                          <details>
                            <summary className={styles.disclosureToggle}>Санаачлагчийн ХОМ үзэх</summary>
                            <div className={styles.missing}>
                              <p><strong>{participant.name}</strong> · {bill.declarationGap}</p>
                              {disclosureSource && <a className={styles.textLink} href={disclosureSource.url}>АТГ-ын мэдүүлгийн бүртгэл</a>}
                            </div>
                          </details>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : <p className={styles.missing}>Мэдээлэл цуглуулаагүй.</p>}
          </section>

          <section className={styles.section} aria-labelledby="bill-votes">
            <h2 id="bill-votes">Санал хураалт</h2>
            {billVotes.length ? (
              <ul className={styles.recordList}>
                {billVotes.map((vote) => {
                  const sitting = sittings.find(({ id }) => id === vote.sittingId)
                  return (
                    <li key={vote.id} id={vote.id}>
                      <div className={styles.meta}>{sitting && formatDate(sitting.date)}</div>
                      <h3>{vote.label}</h3>
                      {vote.title !== vote.label && <p>{vote.title}</p>}
                      <p><strong>Дүн</strong> · {vote.outcome}</p>
                      <Link className={styles.textLink} href={{ pathname: '/compare/', query: { session: vote.sittingId, vote: vote.id } }}>Гишүүдийн саналыг харьцуулах</Link>
                    </li>
                  )
                })}
              </ul>
            ) : <p className={styles.missing}>Тус бүртгэлд хамаарах санал хураалтын мэдээлэл цуглуулаагүй.</p>}
          </section>
        </div>

        <aside className={styles.stack} aria-label="Хуулийн баримт бичгүүд">
          <section className={styles.panel}>
            <h2>Баримт бичиг</h2>
            {bill.texts.length ? (
              <ul className={styles.recordList}>
                {bill.texts.map((entry) => (
                  <li key={entry.sourceId}>
                    <a className={styles.textLink} href={sourceFor(entry.sourceId).url}>{entry.title}</a>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.missing}>Хуулийн эхийн мэдээлэл цуглуулаагүй.</p>}
          </section>
          {bills.length > 1 && (
            <section className={styles.panel}>
              <h2>Төсөвтэй холбоотой бүртгэл</h2>
              <ul className={styles.recordList}>
                {bills.filter((entry) => entry.id !== bill.id).map((entry) => (
                  <li key={entry.id}><Link href={`/bills/${entry.id}`} className={styles.textLink}>{entry.title}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
