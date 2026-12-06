import { Breadcrumb } from '@/components/ui';
import { FeedbackDashboard } from '@/components/feedback';
import { members } from '@/lib/data';

export const metadata = { title: 'Иргэдийн саналын тойм' };

export default function FeedbackPage() {
  const people = members.map(({ id, shortName, slug }) => ({ id, shortName, slug }))
    .sort((a, b) => a.shortName.localeCompare(b.shortName, 'mn'));
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Иргэдийн санал' }]}/>
    <header className="page-heading"><p className="eyebrow">Демо санал асуулга</p>
      <h1>Иргэдийн саналын тойм</h1><p>Оролцогчид гишүүдээс ямар ажлын тайлан авахыг хүсэж байгааг сэдвээр нь харууллаа.</p>
    </header><FeedbackDashboard people={people}/>
  </div>;
}
