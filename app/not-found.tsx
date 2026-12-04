import Link from 'next/link';
import { Icon } from '@/components/ui';

export default function NotFound() {
  return <div className="container page missing-page"><span className="stat-icon"><Icon name="search"/></span><h1>Хуудас олдсонгүй</h1><p>Гишүүний нэрээр хайх эсвэл тойргоо шинээр сонгоорой.</p><div className="button-row"><Link href="/members/" className="button button-primary">Гишүүд</Link><Link href="/districts/" className="button button-secondary">Миний тойрог</Link></div></div>;
}
