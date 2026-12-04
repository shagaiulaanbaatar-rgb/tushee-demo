import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb, Icon, ShareButton, SourceButton } from '@/components/ui';
import { MemberCard } from '@/components/member-card';
import { byId, constituencies, formatDate, members, places, seatChanges, sourceFor, term } from '@/lib/data';
import styles from '../districts.module.css';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return places.map(place => ({ id: place.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = byId(places, (await params).id);
  return { title: place?.name ?? 'Тойрог' };
}

export default async function DistrictPage({ params }: Props) {
  const place = byId(places, (await params).id);
  if (!place) notFound();
  const district = byId(constituencies, place.constituency);
  if (!district) notFound();
  const area = places.filter(item => item.constituency === district.id);
  const neighbors = area.filter(item => item.id !== place.id);
  const roster = members.filter(member => member.mandate === 'district' && member.constituency === district.id);
  const changes = seatChanges.filter(change => change.constituency === district.id);
  const officialRoster = sourceFor(roster[0]?.sourceId ?? 'election-roster');
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Миний тойрог', href: '/districts/' }, { label: place.name }]}/>
    <header className={styles.detailHeader}>
      <div>
        <p className="eyebrow"><Icon name="pin" size={17}/> {term} оны УИХ</p>
        <h1>{place.name}</h1>
        <p className={styles.mandate}>{district.id}-р тойрог <span aria-hidden="true">·</span> {district.seats} суудал</p>
        {neighbors.length > 0 && <div className={styles.neighbors}>
          <p>Нэг тойрогт багтдаг газар</p>
          <ul>{neighbors.map(item => <li key={item.id}><Link href={`/districts/${item.id}/`}>{item.name}</Link></li>)}</ul>
        </div>}
      </div>
      <ShareButton/>
    </header>

    <div className={styles.detailGrid}>
      <div>
        <section className="page-section" aria-labelledby="district-members-title">
          <div className={`section-row ${styles.sectionTop}`}>
            <div>
              <h2 id="district-members-title">2024 онд сонгогдсон гишүүд</h2>
              <p>Тус тойргийн {district.seats} суудлаас {roster.length} гишүүний мэдээлэл энд бий.</p>
            </div>
            <SourceButton source={officialRoster} eventDate="2024-07-02" label="Сонгуулийн эх сурвалж"/>
          </div>
          {roster.length > 0 && <div className="member-grid district-members">
            {roster.map(member => <MemberCard member={member} key={member.id}/>)}
          </div>}
          {roster.length < district.seats && <div className={`card ${styles.coverage}`}>
            <Icon name="info" size={20}/>
            <div>
              <h3>{roster.length ? 'Энд зарим гишүүний мэдээлэл бий' : 'Энэ тойргийн гишүүдийн мэдээллийг хараахан оруулаагүй'}</h3>
              <p>Бүх гишүүний нэрийг УИХ-ын сонгуулийн тэмдэглэлээс үзээрэй.</p>
              <a className="button button-secondary" href={officialRoster.url} target="_blank" rel="noreferrer"><Icon name="external" size={16}/> Албан ёсны жагсаалтыг нээх <span className="sr-only">(шинэ таб)</span></a>
            </div>
          </div>}
        </section>
        <section className="page-section" aria-labelledby="district-changes-title">
          <h2 id="district-changes-title">Сонгуулийн дараах бүртгэл</h2>
          <div className="card district-change">
            {changes.length > 0 ? changes.map(change => <div key={`${change.date}-${change.sourceId}`}><p>{formatDate(change.date)} · {change.description}</p><SourceButton source={sourceFor(change.sourceId)} eventDate={change.date}/></div>) : <>
              <p>{district.id === 10 ? 'УИХ-ын гишүүдийн жагсаалтад 2024 онд энэ тойргоос сонгогдсон зургаан хүн бүртгэлтэй байна. Суудлын өөрчлөлтийн тусдаа шийдвэрийг энэ хувилбарт бүртгээгүй.' : 'Суудлын өөрчлөлтийн талаарх мэдээллийг энэ хувилбарт хараахан оруулаагүй.'}</p>
              {district.id === 10 && <SourceButton source={sourceFor('official-directory')} label="УИХ-ын гишүүдийн жагсаалт"/>}
            </>}
          </div>
        </section>
      </div>
      <aside className={`district-aside ${styles.detailAside}`} aria-label="Тойргийн мэдээлэл">
        <div className="card aside-card">
          <h2>Тойргийн нутаг дэвсгэр</h2>
          <p>{area.map(item => item.name).join(', ')}</p>
          <SourceButton source={sourceFor(district.sourceId)} label="Тойргийн эх сурвалж"/>
        </div>
        <Link className="button button-secondary" href="/districts/"><Icon name="search" size={18}/> Өөр тойрог хайх</Link>
      </aside>
    </div>
  </div>;
}
