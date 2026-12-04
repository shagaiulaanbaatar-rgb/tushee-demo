import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Avatar, Breadcrumb, Icon, Party, ShareButton, SourceButton } from '@/components/ui'
import {
  attendance, bills, declarations, formatDate, mandateLabel, members, normalizeAmount, sittings,
  sourceFor, sources, term, votes,
} from '@/lib/data'
import styles from '../../compare/detail.module.css'

const sections = [
  { id: 'identity', label: 'Үндсэн мэдээлэл' },
  { id: 'background', label: 'Боловсрол, туршлага' },
  { id: 'activity', label: 'Хууль тогтоох үйл ажиллагаа' },
  { id: 'declaration', label: 'Ил тод байдал ба иргэд' },
]

export function generateStaticParams() {
  return members.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const member = members.find((entry) => entry.slug === slug)
  return { title: member?.shortName ?? 'Гишүүн олдсонгүй' }
}

export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const member = members.find((entry) => entry.slug === slug)
  if (!member) notFound()

  const roles = [...(member.roles ?? [])].sort((a, b) => b.asOf.localeCompare(a.asOf))
  const latestRole = roles[0]
  const background = [
    ...(member.education ?? []).map((entry) => ({ ...entry, kind: 'Боловсрол' })),
    ...(member.career ?? []).map((entry) => ({ ...entry, kind: 'Ажлын туршлага' })),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const billActivities = bills.flatMap((bill) => bill.participants
    .filter((participant) => participant.memberId === member.id)
    .map((participant) => ({
      bill,
      participant,
      date: participant.date ?? bill.stages.find((event) => event.sourceId === participant.sourceId)?.date,
    })))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
  const namedVotes = votes.flatMap((vote) => vote.choices
    .filter((choice) => choice.memberId === member.id)
    .map((choice) => ({ vote, choice, sitting: sittings.find(({ id }) => id === vote.sittingId) })))
    .sort((a, b) => (b.sitting?.date ?? '').localeCompare(a.sitting?.date ?? ''))
  const observations = attendance.filter((entry) => entry.memberId === member.id)
    .map((entry) => ({ entry, sitting: sittings.find(({ id }) => id === entry.sittingId) }))
    .sort((a, b) => (b.sitting?.date ?? '').localeCompare(a.sitting?.date ?? ''))
  const disclosures = declarations.filter((entry) => entry.memberId === member.id)
    .sort((a, b) => b.year - a.year)
  const sponsorRecord = billActivities.find(({ bill, participant }) => bill.declarationGap && participant.role === 'sponsor')
  const disclosureSource = sponsorRecord?.participant.declarationSourceId
    ? sourceFor(sponsorRecord.participant.declarationSourceId)
    : sources.find(({ id }) => id === 'src-iaac-public')

  return (
    <div className={styles.page}>
      <Breadcrumb items={[{ label: 'Гишүүд', href: '/members' }, { label: member.shortName }]} />
      <header className={styles.hero}>
        <div className={styles.heroProfile}>
          <Avatar member={member} size="lg" />
          <div className={styles.profileText}>
            <p className={styles.kicker}>{term} · Улсын Их Хурал</p>
            <h1 className={styles.heroTitle}>{member.name}</h1>
            <div className={styles.meta}>
              <Party member={member} />
              <span>{mandateLabel(member)}</span>
              {member.short && <span className={styles.pill}>Товч бүртгэл</span>}
            </div>
            {latestRole && (
              <div className={styles.actions}>
                <p><strong>{latestRole.title}</strong><br/><span className={styles.meta}>Баримтын огноо · {formatDate(latestRole.asOf)}</span></p>
                <SourceButton source={sourceFor(latestRole.asOfSourceId ?? latestRole.sourceId)} eventDate={latestRole.asOf} />
              </div>
            )}
          </div>
        </div>
        {member.portrait && (
          <div className={styles.meta}>
            <span>Зургийн эх үүсвэр · {member.portrait.credit}</span>
            <SourceButton source={sourceFor(member.portrait.sourceId)} label="Зургийн эх сурвалж" />
          </div>
        )}
        <div className={styles.actions}>
          <Link className="button button-primary" href={{ pathname: '/compare', query: { left: member.id } }}>
            <Icon name="scale" size={17} /> Харьцуулах
          </Link>
          <ShareButton />
        </div>
      </header>

      <nav aria-label="Гишүүний мэдээллийн хэсгүүд" className={styles.sectionLinks}>
        {sections.map((section) => <a href={`#${section.id}`} key={section.id}>{section.label}</a>)}
      </nav>

      <div className={`${styles.bodyGrid} ${styles.asideGrid}`}>
        <div className={styles.stack}>
          <section id="identity" className={styles.section}>
            <h2>Үндсэн мэдээлэл</h2>
            <dl className={styles.factList}>
              <div>
                <dt>Сонгогдсон хэлбэр</dt><dd>{mandateLabel(member)}</dd>
                <dd><SourceButton source={sourceFor(member.sourceId)} eventDate="2024-06-28" /></dd>
              </div>
              <div>
                <dt>Сонгуулийн нэр дэвшилт</dt><dd><Party member={member} /></dd>
                <dd><SourceButton source={sourceFor(member.partySourceId ?? member.sourceId)} eventDate="2024-06-28" /></dd>
              </div>
              {member.profession && (
                <div>
                  <dt>Мэргэжил</dt><dd>{member.profession.title}</dd>
                  <dd><SourceButton source={sourceFor(member.profession.sourceId)} /></dd>
                </div>
              )}
              {member.committee && (
                <div>
                  <dt>Байнгын хороо</dt><dd>{member.committee.title}</dd>
                  <dd><SourceButton source={sourceFor(member.committee.sourceId)} /></dd>
                </div>
              )}
            </dl>
          </section>

          <section id="background" className={styles.section}>
            <h2>Боловсрол, туршлага</h2>
            {background.length ? (
              <ol className={styles.timeline}>
                {background.map((entry) => (
                  <li key={`${entry.title}-${entry.date}`}>
                    <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                    <div><h3>{entry.title}</h3><span className={styles.meta}>{entry.kind}</span></div>
                    <SourceButton source={sourceFor(entry.sourceId)} eventDate={entry.date} />
                  </li>
                ))}
              </ol>
            ) : <p className={styles.missing}>Боловсрол, ажлын туршлагын мэдээлэл цуглуулаагүй.</p>}
          </section>

          <section id="activity" className={styles.section}>
            <h2>Хууль тогтоох үйл ажиллагаа</h2>
            {billActivities.length || namedVotes.length || observations.length ? (
              <ul className={styles.recordList}>
                {billActivities.map(({ bill, participant, date }) => (
                  <li key={`${bill.id}-${participant.role}`}>
                    <div className={styles.meta}>
                      <Icon name="file" size={15} />
                      {date && <time dateTime={date}>{formatDate(date)}</time>}
                      <span>{participant.label}</span>
                    </div>
                    <Link href={`/bills/${bill.id}`} className={`${styles.textLink} ${styles.recordTitle}`}>{bill.title}</Link>
                    <div className={styles.actions}>
                      <SourceButton source={sourceFor(participant.sourceId)} eventDate={participant.submissionSourceId ? undefined : date} />
                      {participant.submissionSourceId && (
                        <SourceButton source={sourceFor(participant.submissionSourceId)} eventDate={date} label="Өргөн мэдүүлсэн баримт" />
                      )}
                    </div>
                  </li>
                ))}
                {observations.map(({ entry, sitting }) => (
                  <li key={`${entry.sittingId}-${entry.status}`}>
                    <div className={styles.meta}><Icon name="calendar" size={15} />{sitting && formatDate(sitting.date)} · Ирц</div>
                    <h3>{entry.label}</h3>
                    <SourceButton source={sourceFor(entry.sourceId)} eventDate={sitting?.date} />
                  </li>
                ))}
                {namedVotes.map(({ vote, choice, sitting }) => (
                  <li key={vote.id}>
                    <div className={styles.meta}><Icon name="check" size={15} />{sitting && formatDate(sitting.date)} · Санал хураалт</div>
                    <Link href={`/bills/${vote.billId}#${vote.id}`} className={`${styles.textLink} ${styles.recordTitle}`}>{vote.label} · {choice.label}</Link>
                    <SourceButton source={sourceFor(choice.sourceId)} eventDate={sitting?.date} />
                  </li>
                ))}
              </ul>
            ) : <p className={styles.missing}>Хууль тогтоох үйл ажиллагааны мэдээлэл цуглуулаагүй.</p>}
          </section>

          <section id="declaration" className={styles.section}>
            <h2>Ил тод байдал ба иргэд</h2>
            <h3>Хөрөнгө, орлогын мэдүүлэг</h3>
            {disclosures.length ? (
              <ul className={styles.recordList}>
                {disclosures.map((declaration) => (
                  <li key={declaration.year} id={`declaration-${declaration.year}`}>
                    <strong>{declaration.year} оны тайлангийн жил</strong>
                    {declaration.filingDate && <p className={styles.meta}>Мэдүүлсэн огноо · {formatDate(declaration.filingDate)}</p>}
                    {declaration.items?.map((item) => {
                      const reported = `${item.amount.toLocaleString('mn-MN')} ${item.unit}`
                      const amount = normalizeAmount(item.amount, item.unit, item.currency)
                      return <p key={item.label}>{item.label} · {amount === item.amount ? reported : `${amount.toLocaleString('mn-MN')} ₮ (${reported})`}</p>
                    })}
                    <SourceButton source={sourceFor(declaration.sourceId)} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.missing}>
                <p>{sponsorRecord?.bill.declarationGap ?? 'Энэ гишүүний нийтэд нээлттэй мэдүүлгийн мэдээлэл цуглуулаагүй.'}</p>
                {sponsorRecord && disclosureSource && <SourceButton source={disclosureSource} label="АТГ-ын бүртгэлийн эх сурвалж" />}
              </div>
            )}
            <h3 className={styles.cardTitle}>Албан холбоо барих суваг</h3>
            {member.contact ? (
              <div className={styles.actions}>
                <a className={styles.textLink} href={member.contact.url}>{member.contact.label}</a>
                <SourceButton source={sourceFor(member.contact.sourceId)} />
              </div>
            ) : <p className={styles.muted}>Мэдээлэл цуглуулаагүй.</p>}
          </section>
        </div>
        <aside className={styles.stack} aria-label="Албан тушаал ба хамрах хүрээ">
          <section className={styles.panel}>
            <h2>Албан тушаалын бүртгэл</h2>
            {roles.length ? (
              <ul className={styles.recordList}>
                {roles.map((role) => (
                  <li key={`${role.title}-${role.start}`}>
                    <h3>{role.title}</h3>
                    <p className={styles.meta}>{formatDate(role.start)}{role.end ? ` – ${formatDate(role.end)}` : ''}</p>
                    <p className={styles.meta}>Бүртгэлд дурдсан огноо · {formatDate(role.asOf)}</p>
                    <div className={styles.actions}>
                      <SourceButton source={sourceFor(role.sourceId)} eventDate={role.start} label="Томилгооны эх сурвалж" />
                      {role.endSourceId && <SourceButton source={sourceFor(role.endSourceId)} eventDate={role.end} label="Чөлөөлсөн шийдвэр" />}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.missing}>Мэдээлэл цуглуулаагүй.</p>}
          </section>
          <section className={styles.panel}>
            <h2>Мэдээллийн хамрах хүрээ</h2>
            <p>{member.short ? 'Энэ нь 2024 оны сонгуулийн дүнгээс оруулсан товч бүртгэл.' : 'Гишүүний талаарх эх сурвалжаар баталгаажуулсан сонгомол мэдээллийг харуулж байна.'}</p>
            <Link className={styles.textLink} href="/methodology">Аргачлал ба эх сурвалж</Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
