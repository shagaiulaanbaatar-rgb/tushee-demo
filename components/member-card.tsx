import Link from 'next/link';
import { type Member, mandateLabel } from '@/lib/data';
import { Avatar, Party } from './ui';

export function MemberCard({ member }: { member: Member }) {
  return <article className="member-card card">
    <div className="member-card-top"><Avatar member={member}/><Party member={member}/></div>
    <div><h3><Link href={`/members/${member.slug}/`}>{member.shortName}</Link></h3><p>{member.name}</p></div>
    <div className="member-card-bottom"><span>{mandateLabel(member)}</span>{member.short && <span>Товч бүртгэл</span>}</div>
  </article>;
}
