import Link from 'next/link';
import { HomeLookup } from '@/components/home-lookup';
import { BillCard } from '@/components/bill-card';
import { Avatar, Icon } from '@/components/ui';
import { bills, chamberSeats, constituencies, formatDate, members, places, sittings, snapshot, term, votes } from '@/lib/data';

const sampleVote = votes.find(vote => vote.id === 'vote-state-budget-2026-final');
const sampleSitting = sittings.find(sitting => sitting.id === sampleVote?.sittingId);
const sampleMembers = members.filter(member => ['mp-001', 'mp-010'].includes(member.id));
const comparisonUrl = `/compare/?left=mp-001&right=mp-010&session=${sampleSitting?.id ?? ''}&vote=${sampleVote?.id ?? ''}`;

export default function HomePage() {
  return <>
    <section className="home-intro" aria-labelledby="home-title">
      <div className="container intro-grid">
        <div className="intro-copy">
          <p className="intro-term"><Icon name="landmark" size={19}/> {term} оны Улсын Их Хурал</p>
          <h1 id="home-title">Таныг УИХ-д хэн <em>төлөөлдөг вэ?</em></h1>
          <p className="intro-summary">Тойргийнхоо гишүүдийг олж, хуулийн явц, ирц, санал хураалтыг эх баримттай нь үзээрэй.</p>
          <HomeLookup places={places}/>
        </div>
        <figure className="intro-picture">
          <img src="/images/government-palace.webp" width={1500} height={887} fetchPriority="high" alt="Сүхбаатарын талбайгаас харагдах Төрийн ордон"/>
          <figcaption><span>Төрийн ордон, Улаанбаатар</span><a href="https://commons.wikimedia.org/wiki/File:Government_Palace,_Ulaanbaator.jpg" target="_blank" rel="noreferrer">Bernard Gagnon · CC0</a></figcaption>
        </figure>
      </div>
    </section>

    <div className="container home-main">
      <section className="coverage-strip" aria-label="Мэдээллийн хамрах хүрээ">
        <div><Icon name="pin"/><span><strong>{constituencies.length} тойрог</strong>Сонгуулийн тойргийн мэдээлэл</span></div>
        <div><Icon name="users"/><span><strong>{members.length} / {chamberSeats} гишүүн</strong>Демод багтсан танилцуулга</span></div>
        <Link href="/methodology/"><Icon name="book"/><span><strong>Аргачлал ба эх сурвалж</strong>Шалгасан огноо · {formatDate(snapshot)}</span></Link>
      </section>

      <div className="home-explore">
        <section className="home-bills" aria-labelledby="home-bills-title">
          <div className="home-section-heading">
            <div><h2 id="home-bills-title">Хууль, төсөл</h2><p>Санаачилгаас шийдвэр хүртэлх явцыг харах</p></div>
            <Link className="button button-secondary" href="/bills/">Бүртгэлүүдийг үзэх</Link>
          </div>
          <div className="bill-list">{bills.map(bill => <BillCard bill={bill} key={bill.id}/>)}</div>
        </section>

        {sampleSitting && sampleVote && <section className="home-compare" aria-labelledby="home-compare-title">
          <div className="home-section-heading"><div><h2 id="home-compare-title">Гишүүдийг харьцуулах</h2><p>Нэг хуралдаан, хоёр гишүүн</p></div></div>
          <div className="comparison-example card">
            <div className="example-date"><Icon name="calendar" size={18}/><time dateTime={sampleSitting.date}>{formatDate(sampleSitting.date)}</time></div>
            <div className="example-members">{sampleMembers.map(member => <div key={member.id}><Avatar member={member} size="sm"/><strong>{member.shortName}</strong></div>)}</div>
            <p>Төсвийн санал хураалтын бүртгэл болон тухайн өдрийн ирцийг зэрэгцүүлж хараарай.</p>
            <Link className="button button-primary" href={comparisonUrl}><Icon name="scale" size={18}/>Харьцуулалтыг нээх</Link>
          </div>
        </section>}
      </div>
    </div>
  </>;
}
