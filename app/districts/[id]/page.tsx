import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb, Icon, ShareButton, SourceButton } from '@/components/ui';
import { MemberCard } from '@/components/member-card';
import { PlacePicker } from '@/components/place-picker';
import { byId, constituencies, formatDate, members, places, seatChanges, sourceFor, term } from '@/lib/data';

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
  const roster = members.filter(member => member.mandate === 'district' && member.constituency === district.id);
  const changes = seatChanges.filter(change => change.constituency === district.id);
  const officialRoster = sourceFor(roster[0]?.sourceId ?? 'election-roster');
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Миний тойрог', href: '/districts/' }, { label: place.name }]}/>
    <header className="district-banner"><div>
      <p className="eyebrow"><Icon name="pin" size={16}/> {term} ОНЫ УИХ</p>
      <h1>{place.name}</h1><p>{district.id}-р тойрог · {district.seats} суудал</p>
      <div className="area-links" aria-label="Тойрогт багтах газар">
        {area.map(item => item.id === place.id ? <span key={item.id} className="area-pill current">{item.name}</span> : <Link className="area-pill" href={`/districts/${item.id}/`} key={item.id}>{item.name}</Link>)}
      </div>
    </div><ShareButton/></header>

    <div className="district-layout">
      <div>
        <section className="page-section"><div className="section-row"><div><p className="eyebrow">2024 оны сонгуулийн дүн</p><h2>Сонгогдсон гишүүд</h2></div><SourceButton source={officialRoster} eventDate="2024-07-02"/></div>
          <p className="coverage-tag"><Icon name="info" size={17}/> Демод {roster.length}/{district.seats} гишүүн багтсан</p>
          {roster.length ? <div className="member-grid district-members">{roster.map(member => <MemberCard member={member} key={member.id}/>)}</div> :
            <div className="card empty-state"><h3>Энэ тойргийн гишүүдийн мэдээлэл цуглуулаагүй</h3><p>2024 оны сонгуулийн бүрэн жагсаалтыг УИХ-ын тэмдэглэлээс харах боломжтой.</p><a className="button button-secondary" href={officialRoster.url} target="_blank" rel="noreferrer">Албан ёсны жагсаалт</a></div>}
        </section>
        <section className="page-section"><h2>Сонгуулийн дараах өөрчлөлт</h2><div className="card district-change">
          {changes.length ? changes.map(change => <div key={`${change.date}-${change.sourceId}`}><p>{formatDate(change.date)} · {change.description}</p><SourceButton source={sourceFor(change.sourceId)} eventDate={change.date}/></div>) : <>
            <p>{district.id === 10 ? 'УИХ-ын гишүүдийн жагсаалтад 2024 онд энэ тойргоос сонгогдсон зургаан хүн бүртгэлтэй байна. Суудлын өөрчлөлтийн тусдаа шийдвэр демод бүртгэгдээгүй.' : 'Суудлын өөрчлөлтийн мэдээлэл цуглуулаагүй.'}</p>
            {district.id === 10 && <SourceButton source={sourceFor('official-directory')}/>}
          </>}
        </div></section>
      </div>
      <aside className="district-aside">
        <div className="card aside-card"><h2>Тойргийн хил</h2><p>{area.map(item => item.name).join(', ')}</p><SourceButton source={sourceFor(district.sourceId)}/></div>
        <div className="card aside-card"><h2>Өөр газар сонгох</h2><PlacePicker places={places}/></div>
      </aside>
    </div>
  </div>;
}
