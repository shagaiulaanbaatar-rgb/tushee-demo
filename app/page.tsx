import Link from 'next/link';
import { Icon } from '@/components/ui';
import { PlacePicker } from '@/components/place-picker';
import { chamberSeats, constituencies, members, places, term } from '@/lib/data';

const paths = [
  { icon: 'pin', title: 'Сүхбаатар, Чингэлтэй', href: '/districts/sukhbaatar-district/', description: '10-р тойрогт 2024 онд сонгогдсон зургаан гишүүн.', action: 'Тойргоо үзэх' },
  { icon: 'scale', title: 'Гишүүдийг харьцуулах', href: '/compare/?left=mp-001&right=mp-010&session=sitting-2025-11-12', description: 'Нэг хуралдааны ирц, саналын бүртгэлийг зэрэгцүүлж үзэх.', action: 'Харьцуулах' },
  { icon: 'file', title: 'Төсвийн тухай хуулийн төсөл', href: '/bills/bill-budget-transparency-2026/', description: '2026 оны есдүгээр сард өргөн мэдүүлсэн төслийн явц, санаачлагчид.', action: 'Төслийг үзэх' },
];

export default function HomePage() {
  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-art" role="img" aria-label="Сүхбаатарын талбайн хойд талд байрлах Төрийн ордон"/>
      <div className="container hero-inner">
        <p className="hero-term"><span/> УЛСЫН ИХ ХУРАЛ <span className="hero-term-divider"/> {term}</p>
        <h1 id="home-title">Таныг УИХ-д хэн<br className="desktop-break"/> <em>төлөөлдөг вэ?</em></h1>
        <p className="hero-summary">Тойргийнхоо гишүүдийг олж, тэдний үйл ажиллагааг эх баримтаас нь хараарай.</p>
        <PlacePicker places={places} initialId="sukhbaatar-district"/>
        <Link className="hero-search" href="/members/"><Icon name="search" size={18}/>Гишүүний нэрээр хайх</Link>
      </div>
      <a className="hero-credit" href="https://commons.wikimedia.org/wiki/File:Government_Palace,_Ulaanbaator.jpg" target="_blank" rel="noreferrer">Төрийн ордон · Bernard Gagnon / CC0</a>
    </section>

    <div className="home-content">
      <section className="container stats" aria-label="УИХ-ын бүтэц ба демогийн хамрах хүрээ">
        <div className="stat"><span className="stat-icon"><Icon name="landmark"/></span><div><strong>{chamberSeats}</strong><span>УИХ-ын нийт суудал</span></div></div>
        <div className="stat"><span className="stat-icon"><Icon name="pin"/></span><div><strong>{constituencies.length}</strong><span>Сонгуулийн тойрог</span></div></div>
        <div className="stat"><span className="stat-icon"><Icon name="users"/></span><div><strong>{members.length}<small> / {chamberSeats}</small></strong><span>Демод багтсан гишүүн</span></div></div>
        <Link className="stat stat-method" href="/methodology/"><span className="stat-icon"><Icon name="book"/></span><div><strong>Хамрах хүрээ</strong><span>Аргачлал ба эх сурвалж</span></div></Link>
      </section>

      <section className="container home-paths" aria-labelledby="paths-heading">
        <div className="home-section-heading"><div><p className="eyebrow">Демогоор үзэх</p><h2 id="paths-heading">Тойргоос эх баримт хүртэл</h2></div></div>
        <div className="paths-grid">
          {paths.map(path => <Link className="path-card" key={path.href} href={path.href}>
            <span className="path-icon"><Icon name={path.icon} size={24}/></span>
            <h3>{path.title}</h3><p>{path.description}</p><span className="path-action">{path.action}</span>
          </Link>)}
        </div>
      </section>
    </div>
  </>;
}
