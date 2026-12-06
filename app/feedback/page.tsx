import { Breadcrumb } from '@/components/ui';
import { FeedbackDashboard } from '@/components/feedback';
import { feedbackPeople } from '@/lib/feedback-people.mjs';
import { participantPortrait } from '@/lib/participant-portraits';
import styles from '@/components/feedback.module.css';

export const metadata = { title: 'Иргэдийн санал' };

export default function FeedbackPage() {
  const people = feedbackPeople.map(person => ({ ...person, portrait: person.portrait || participantPortrait(person.shortName)?.src || '' }));
  return <div className="container page">
    <Breadcrumb items={[{ label: 'Иргэдийн санал' }]}/>
    <header className={styles.hero}>
      <img src="/images/government-palace.webp" alt="" width="1500" height="887"/>
      <div><small>Демо санал асуулга</small><h1>Иргэдийн санал</h1>
        <p>Та гишүүнээсээ ямар ажлын тайлан авахыг хүсэж байна вэ?</p></div>
    </header>
    <FeedbackDashboard people={people}/>
  </div>;
}
