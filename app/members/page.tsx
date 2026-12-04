import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Breadcrumb } from '@/components/ui';
import { MemberCard } from '@/components/member-card';
import { chamberSeats, members, term } from '@/lib/data';
import { Directory } from './directory';
import styles from './directory.module.css';

export const metadata: Metadata = { title: 'Гишүүд' };

export default function MembersPage() {
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Гишүүд' }]}/>
    <header className={`page-heading ${styles.directoryHeading}`}>
      <p className="eyebrow">УИХ · {term}</p>
      <h1>УИХ-ын гишүүд</h1>
      <p>Гишүүнээ нэрээр нь олоод тойрог, нам, үйл ажиллагааны мэдээллийг үзээрэй.</p>
      <p className={styles.coverage}>{chamberSeats} гишүүнээс {members.length}-ын мэдээлэл багтсан.</p>
    </header>
    <Suspense fallback={<div className="member-grid">{[...members].sort((a, b) => a.shortName.localeCompare(b.shortName, 'mn')).map(member => <MemberCard key={member.id} member={member}/>)}</div>}><Directory/></Suspense>
  </div>;
}
