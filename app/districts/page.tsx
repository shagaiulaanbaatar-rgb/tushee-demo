import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumb, Icon } from '@/components/ui';
import { PlacePicker } from '@/components/place-picker';
import { constituencies, places, term } from '@/lib/data';

export const metadata: Metadata = { title: 'Миний тойрог' };

export default function DistrictsPage() {
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Миний тойрог' }]}/>
    <header className="page-heading"><p className="eyebrow">{term} оны УИХ</p><h1>Миний тойрог</h1><p>Аймаг, дүүргээ сонгож сонгуулийн тойрог, суудлын тоо болон 2024 оны сонгуулиар сонгогдсон гишүүдийг хараарай.</p></header>
    <div className="card picker-card"><PlacePicker places={places}/></div>
    <section className="page-section"><h2>Сонгуулийн тойргууд</h2><div className="district-index">
      {constituencies.map(row => <article key={row.id} className="card district-index-item">
        <span className="stat-icon"><Icon name="pin"/></span><h3>{row.id}-р тойрог</h3><span>{row.seats} суудал</span>
        <ul>{places.filter(place => place.constituency === row.id).map(place => <li key={place.id}><Link href={`/districts/${place.id}/`}>{place.name}</Link></li>)}</ul>
      </article>)}
    </div></section>
  </div>;
}
