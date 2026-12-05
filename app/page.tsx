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
      <img className="intro-picture" src="/images/government-palace.webp" width={1500} height={887} fetchPriority="high" alt=""/>
      <div className="container intro-grid">
        <div className="intro-copy">
          <p className="intro-term">{term} оны Улсын Их Хурал</p>
          <h1 id="home-title">Таныг УИХ-д хэн <em>төлөөлдөг вэ?</em></h1>
          <p className="intro-summary">Төлөөлөгчөө олж, сонгуулийн мөрийн хөтөлбөр болон УИХ дахь үйл ажиллагаатай нь танилцаарай.</p>
        </div>
      </div>
    </section>

    <div className="container home-main">
      <section className="home-find" aria-labelledby="find-title">
        <h2 id="find-title">Гишүүнээ олох</h2>
        <HomeLookup places={places}/>
      </section>
      <section className="coverage-strip" aria-label="Мэдээллийн хамрах хүрээ">
        <div><strong>{constituencies.length}</strong><span>Сонгуулийн тойрог</span></div>
        <div><strong>{members.length} / {chamberSeats}</strong><span>Демод багтсан гишүүн</span></div>
        <div className="snapshot-date"><Icon name="calendar" size={18}/><span>Мэдээлэл шалгасан огноо · {formatDate(snapshot)}</span></div>
      </section>

      <div className="home-explore">
        <section className="home-bills" aria-labelledby="home-bills-title">
          <div className="home-section-heading">
            <h2 id="home-bills-title">Хууль, төсөл</h2>
            <Link className="editorial-link" href="/bills/">Бүх бүртгэл</Link>
          </div>
          <div className="bill-list">{bills.map(bill => <BillCard bill={bill} key={bill.id}/>)}</div>
        </section>

        {sampleSitting && sampleVote && <section className="home-compare" aria-labelledby="home-compare-title">
          <div className="home-section-heading"><h2 id="home-compare-title">Гишүүдийг харьцуулах</h2></div>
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
