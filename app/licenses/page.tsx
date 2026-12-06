import { Breadcrumb } from '@/components/ui'
import { participantPortraits } from '@/lib/participant-portraits'
import styles from '../compare/detail.module.css'

export const metadata = { title: 'Зохиогчийн эрх' }

const attribution = 'https://creativecommons.org/licenses/by/4.0/'
const photos = [
  {
    name: 'Төрийн ордон',
    author: 'Bernard Gagnon',
    file: 'https://commons.wikimedia.org/wiki/File:Government_Palace,_Ulaanbaator.jpg',
    license: 'CC0 1.0',
    terms: 'https://creativecommons.org/publicdomain/zero/1.0/',
    changes: 'Хэмжээг багасгаж, WebP хэлбэрт хөрвүүлсэн.',
  },
  {
    name: 'Н.Учралын хөрөг',
    author: 'Монгол Улсын Засгийн газар',
    file: 'https://commons.wikimedia.org/wiki/File:Prime_Minister_Nyam-Osoryn_Uchral,_Official_Portrait_2026_(cropped).png',
    license: 'CC BY 4.0',
    terms: attribution,
    changes: 'Тайрч, тоон засвар хийсэн хувилбарыг багасгаж, WebP хэлбэрт хөрвүүлсэн.',
  },
  {
    name: 'С.Бямбацогтын хөрөг',
    author: 'Parliament.mn',
    file: 'https://commons.wikimedia.org/wiki/File:Sandagiin_Byambatsogt,_official_portrait_as_Chairman_of_the_State_Great_Khural.jpg',
    license: 'CC BY 4.0',
    terms: attribution,
    changes: 'Дэлгэцэд тохируулж тайрч харуулсан.',
  },
  {
    name: 'Т.Доржхандын хөрөг',
    author: 'Bilguunamarbayar',
    file: 'https://commons.wikimedia.org/wiki/File:Dorjkhand_(Mongolian_MP).jpg',
    license: 'CC BY-SA 4.0',
    terms: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changes: 'Дэлгэцэд тохируулж тайрч харуулсан. Зургийг ижил лицензээр ашиглана.',
  },
  {
    name: 'Б.Батцэцэгийн хөрөг',
    author: 'Freddie Everett, АНУ-ын Төрийн департамент',
    file: 'https://commons.wikimedia.org/wiki/File:Batmunkh_Battsetseg,_Foreign_Minister_of_Mongolia_at_the_Department_of_State_in_Washington,_D.C._on_July_23,_2024_(cropped).jpg',
    license: 'Нийтийн өмч',
    changes: 'Албан ёсны зургаас тайрсан хувилбар.',
  },
]

export default function LicensesPage() {
  return <div className={`${styles.page} ${styles.readingPage}`}>
    <Breadcrumb items={[{ label: 'Зохиогчийн эрх' }]} />
    <header className={styles.hero}><h1 className={styles.heroTitle}>Зохиогчийн эрх</h1></header>
    <section className={`${styles.section} ${styles.bodyGrid}`} aria-labelledby="photo-licenses">
      <div>
        <h2 id="photo-licenses">Гэрэл зургийн лиценз</h2>
        <ul className={styles.recordList}>
          {photos.map(photo => <li key={photo.file}>
            <h3><a href={photo.file}>{photo.name}</a></h3>
            <p>{photo.author} · {photo.terms ? <a href={photo.terms}>{photo.license}</a> : photo.license}</p>
            <p className={styles.meta}>{photo.changes}</p>
          </li>)}
        </ul>
        <h2>Гишүүдийн албан ёсны хөрөг</h2>
        <p>Улсын Их Хурлын Тамгын газрын гишүүдийн танилцуулгад нийтэлсэн гэрэл зургуудыг WebP хэлбэрт хөрвүүлэв.</p>
        <p>«Түшээ эрэмбэ» хэсгийн нэмэлт хөргүүдийг <a href="https://old.parliament.mn/cv/">УИХ-ын гишүүдийн албан ёсны лавлахаас</a> авав.</p>
        <ul className={styles.recordList}>
          {participantPortraits.map(({ name, profile }) => <li key={profile}>
            <a href={profile}>{name}</a>
          </li>)}
        </ul>
      </div>
    </section>
  </div>
}
