import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumb, Icon } from '@/components/ui';
import { PlacePicker } from '@/components/place-picker';
import { constituencies, places, term } from '@/lib/data';
import styles from './districts.module.css';

export const metadata: Metadata = {
  title: 'Миний тойрог',
  description: 'Аймаг, дүүргээр хайж, 2024 оны сонгуулиар тойргоос тань сонгогдсон УИХ-ын гишүүдийг хараарай.',
};

const groups = [
  { type: 'district', name: 'Улаанбаатарын дүүргүүд', unit: 'дүүрэг', icon: 'landmark' },
  { type: 'aimag', name: 'Аймгууд', unit: 'аймаг', icon: 'pin' },
] as const;

export default function DistrictsPage() {
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Миний тойрог' }]}/>
    <header className="page-heading">
      <p className="eyebrow">{term} оны УИХ</p>
      <h1>Миний тойрог</h1>
      <p>2024 онд танай тойргоос хэн сонгогдсоныг аймаг, дүүргээрээ хайж олоорой.</p>
    </header>

    <div className={`card ${styles.finder}`}><PlacePicker places={places}/></div>

    <section className="page-section" aria-labelledby="district-list-title">
      <div className={styles.sectionIntro}>
        <h2 id="district-list-title">Жагсаалтаас сонгох</h2>
        <p>{constituencies.length} сонгуулийн тойрогт багтах аймаг, дүүргүүд.</p>
      </div>
      <div className={styles.groups}>
        {groups.map(group => {
          const areas = places.filter(place => place.type === group.type).sort((a, b) => a.name.localeCompare(b.name, 'mn'));
          return <details key={group.type} className={`card ${styles.group}`}>
            <summary className={styles.groupToggle}>
              <span className={styles.groupIcon}><Icon name={group.icon} size={22}/></span>
              <span><strong>{group.name}</strong><small>{areas.length} {group.unit}</small></span>
              <Icon name="chevron" size={20} className={styles.groupChevron}/>
            </summary>
            <ul className={styles.areaList}>
              {areas.map(place => <li key={place.id}>
                <Link href={`/districts/${place.id}/`}>
                  <span>{place.name}</span><small>{place.constituency}-р тойрог</small>
                </Link>
              </li>)}
            </ul>
          </details>;
        })}
      </div>
    </section>
  </div>;
}
