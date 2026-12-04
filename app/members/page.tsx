import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Breadcrumb } from '@/components/ui';
import { MemberCard } from '@/components/member-card';
import { members, term } from '@/lib/data';
import { Directory } from './directory';

export const metadata: Metadata = { title: 'Гишүүд' };

export default function MembersPage() {
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Гишүүд' }]}/>
    <header className="page-heading"><p className="eyebrow">{term} оны УИХ</p><h1>УИХ-ын гишүүд</h1><p>Нэр, нам, сонгогдсон хэлбэрээр хайж, гишүүний эх сурвалжтай бүртгэлийг үзээрэй.</p></header>
    <Suspense fallback={<div className="member-grid">{[...members].sort((a, b) => a.shortName.localeCompare(b.shortName, 'mn')).map(member => <MemberCard key={member.id} member={member}/>)}</div>}><Directory/></Suspense>
  </div>;
}
