import { Breadcrumb } from '@/components/ui';
import { RankingBoard } from './ranking-board';

export const metadata = { title: 'Түшээ эрэмбэ', description: 'Нийслэлийн 9 дүүрэг, 21 аймгийн гишүүдийн улирлын эрэмбийг жишээ өгөгдлөөр үзээрэй.' };

export default function RankingPage() {
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Түшээ эрэмбэ' }]}/>
    <RankingBoard/>
  </div>;
}
