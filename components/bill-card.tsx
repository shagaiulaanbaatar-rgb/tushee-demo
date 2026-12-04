import Link from 'next/link';
import { bills, formatDate } from '@/lib/data';
import { Icon } from './ui';

export function BillCard({ bill }: { bill: (typeof bills)[number] }) {
  const stage = [...bill.stages].sort((a, b) => b.date.localeCompare(a.date))[0];
  return <article className="bill-card card">
    <span className="bill-symbol"><Icon name="file" size={23}/></span>
    <div>
      {stage && <div className="bill-meta"><span className="badge">{stage.label}</span><time dateTime={stage.date}>{formatDate(stage.date)}</time></div>}
      <h3><Link href={`/bills/${bill.id}/`}>{bill.title}</Link></h3>
      <p>{bill.summary}</p>
    </div>
  </article>;
}
