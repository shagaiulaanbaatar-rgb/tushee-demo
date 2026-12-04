import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb, Icon, ShareButton, SourceButton } from '@/components/ui'
import { bills, declarations, formatDate, members, sittings, sourceFor, sources, votes } from '@/lib/data'
import styles from '../../compare/detail.module.css'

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
        <div className={styles.actions}>
          {latest && <SourceButton source={sourceFor(latest.sourceId)} eventDate={latest.date} />}
          <ShareButton />
        </div>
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
                    <SourceButton source={sourceFor(stage.sourceId)} eventDate={stage.date} />
                  </li>
                ))}
              </ol>
            ) : <p className={styles.missing}>Мэдээлэл цуглуулаагүй.</p>}
          </section>

          <section className={styles.section} aria-labelledby="bill-people">
            <h2 id="bill-people">Оролцогчид ба үүрэг</h2>
            {bill.participants.length ? (
              <ul className={styles.recordList}>
                {bill.participants.map((participant) => {
                  const member = members.find(({ id }) => id === participant.memberId)
                  const date = participant.date ?? stages.find(({ sourceId }) => sourceId === participant.sourceId)?.date
                  const disclosures = declarations.filter(({ memberId }) => memberId === member?.id).sort((a, b) => b.year - a.year)
                  const disclosure = disclosures.find(({ year }) => year.toString() === date?.slice(0, 4)) ?? disclosures[0]
                  const disclosureAnchor = disclosure ? `declaration-${disclosure.year}` : 'declaration'
                  const disclosureSource = participant.declarationSourceId ? sourceFor(participant.declarationSourceId) : disclosureRegistry
                  return (
                    <li key={`${participant.name}-${participant.role}`}>
                      <div className={styles.meta}>{participant.label}{date && ` · ${formatDate(date)}`}</div>
                      {member ? <Link className={`${styles.textLink} ${styles.recordTitle}`} href={`/members/${member.slug}`}>{participant.name}</Link> : <h3>{participant.name}</h3>}
                      <div className={styles.actions}>
                        <SourceButton source={sourceFor(participant.sourceId)} eventDate={participant.submissionSourceId ? undefined : date} />
                        {participant.submissionSourceId && (
                          <SourceButton source={sourceFor(participant.submissionSourceId)} eventDate={date} label="Өргөн мэдүүлсэн баримт" />
                        )}
                        {member && participant.role !== 'recipient' && (
                          <Link className={styles.actionLink} href={`/members/${member.slug}/#${disclosureAnchor}`}>
                            {participant.role === 'sponsor' ? 'Санаачлагчийн ХОМ үзэх' : 'Мэдүүлгийн бүртгэл үзэх'}
                          </Link>
                        )}
                      </div>
                      {!member && participant.role === 'sponsor' && bill.declarationGap && (
                        <details>
                          <summary className={styles.disclosureToggle}>Санаачлагчийн ХОМ үзэх</summary>
                          <div className={styles.missing}>
                            <p><strong>{participant.name}</strong> · {bill.declarationGap}</p>
                            {disclosureSource && <SourceButton source={disclosureSource} label="АТГ-ын бүртгэлийн эх сурвалж" />}
                          </div>
                        </details>
                      )}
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
                      <div className={styles.actions}>
                        <SourceButton source={sourceFor(vote.sourceId)} eventDate={sitting?.date} />
                        <Link className={styles.actionLink} href={{ pathname: '/compare', query: { session: vote.sittingId, vote: vote.id } }}>Гишүүдийн саналыг харьцуулах</Link>
                      </div>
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
                    <h3>{entry.title}</h3>
                    <SourceButton source={sourceFor(entry.sourceId)} />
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
