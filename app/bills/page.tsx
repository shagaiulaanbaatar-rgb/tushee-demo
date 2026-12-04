import type { Metadata } from 'next';
import { BillCard } from '@/components/bill-card';
import { Breadcrumb } from '@/components/ui';
import { bills } from '@/lib/data';

export const metadata: Metadata = { title: 'Хууль, төсөл' };

export default function BillsPage() {
  return <div className="container page bills-page">
    <Breadcrumb items={[{ label: 'Хууль, төсөл' }]}/>
    <header className="page-heading"><h1>Хууль, төсөл</h1><p>Төслийн агуулга, хэлэлцүүлгийн явц, санал хураалт болон эх баримтыг нэг дороос үзээрэй.</p></header>
    <section aria-label="Хууль, төслийн бүртгэл" className="bill-list">
      <p className="muted">Демод багтсан {bills.length} бүртгэл</p>
      {bills.map(bill => <BillCard bill={bill} key={bill.id}/>)}
    </section>
  </div>;
}
