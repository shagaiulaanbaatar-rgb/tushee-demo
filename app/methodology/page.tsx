import Link from 'next/link'
import { Breadcrumb, Icon, SourceButton } from '@/components/ui'
import { attendance, bills, declarations, formatDate, members, snapshot, sources, term, votes } from '@/lib/data'
import styles from '../compare/detail.module.css'

export const metadata = { title: 'Аргачлал ба эх сурвалж' }

export default function MethodologyPage() {
  const districtMembers = members.filter(({ mandate }) => mandate === 'district').length
  const sourceOrder = [...sources].sort((a, b) => a.publisher.localeCompare(b.publisher, 'mn'))

  return (
    <div className={styles.page}>
      <Breadcrumb items={[{ label: 'Аргачлал ба эх сурвалж' }]} />
      <header className={styles.hero}>
        <div className={styles.meta}><Icon name="book" size={17} /><p className={styles.kicker}>tushee.mn</p></div>
        <h1 className={styles.heroTitle}>Аргачлал ба эх сурвалж</h1>
        <p className={styles.heroCopy}>tushee.mn нь {term} оны Улсын Их Хурлын сонгууль, гишүүдийн үйл ажиллагааны талаарх хараат бус лавлах юм. Бүртгэл бүрээс тулгуур болсон нийтэд нээлттэй баримт бичгийг үзэх боломжтой.</p>
        <div className={styles.meta}><Icon name="calendar" size={16} /> Мэдээллийн хувилбар · {formatDate(snapshot)}</div>
      </header>

      <nav aria-label="Аргачлалын хэсгүүд" className={styles.sectionLinks}>
        <a href="#coverage">Хамрах хүрээ</a>
        <a href="#metrics">Үзүүлэлтийн утга</a>
        <a href="#sources">Эх сурвалж</a>
        <a href="#corrections">Залруулга</a>
      </nav>

      <div className={`${styles.bodyGrid} ${styles.asideGrid}`}>
        <div className={styles.stack}>
          <section id="coverage" className={styles.section}>
            <h2>Хамрах хүрээ</h2>
            <p>УИХ-ын 126 суудлын 78 нь тойргийн, 48 нь нам, эвслийн жагсаалтын мандат юм. Сонгуулийн үр дүнг 2024 оны байдлаар харуулж, дараах өөрчлөлтийг огноо бүхий тусдаа эх сурвалжаар тэмдэглэнэ.</p>
            <dl className={`${styles.compareValues} ${styles.twoColumns}`}>
              <div><dt>Тойргоос сонгогдсон</dt><dd><strong>{districtMembers} / 78</strong> суудал</dd></div>
              <div><dt>Жагсаалтаар сонгогдсон</dt><dd><strong>{members.length - districtMembers} / 48</strong> суудал</dd></div>
              <div><dt>Ирцийн ажиглалт</dt><dd><strong>{attendance.length}</strong> бүртгэл · {new Set(attendance.map(row => row.sittingId)).size} хуралдаан</dd></div>
              <div><dt>Хууль тогтоох бүртгэл</dt><dd><strong>{bills.length}</strong> бүртгэл · {votes.length} санал хураалт</dd></div>
            </dl>
          </section>

          <section id="metrics" className={styles.section}>
            <h2>Үзүүлэлтийн утга</h2>
            <ul className={styles.methodList}>
              <li><strong>Ирц.</strong> Хоцорч ирсэн бүртгэлийг ирсэнд тооцно. Томилолт, чөлөө болон тасалсан ажиглалтыг эх сурвалжийн нэршлээр харуулна. Хэсэгчилсэн бүртгэлд ажигласан тоог харуулж, хугацааны нийт ирцийн хувийг алгасана.</li>
              <li><strong>Нэрийн санал.</strong> Гишүүний сонголтыг тухайн асуулгын нэрийн бүртгэлээс авна. «Санал өгөөгүй» гэдэг нь эх сурвалжид тийн тэмдэглэсэн бүртгэл юм.</li>
              <li><strong>Демод багтсан төсөл.</strong> Санаачлагчийн үүрэг нь баримтаар тогтоогдсон төслийг нэг удаа тоолно. Хамтарсан санаачилга уг тоонд багтана. Батлагдсан төсөлд огноо бүхий баталсан шийдвэр шаардана.</li>
              <li><strong>Хөрөнгө, орлогын мэдүүлэг.</strong> Тайлангийн жил нь мэдүүлэгт хамрагдсан хугацаа юм. Мэдүүлсэн огноо нь АТГ-д гаргасан өдрийг илэрхийлнэ. Төслийн үйл явдал ба мэдүүлгийн жил тус бүр өөрийн эх сурвалжтай.</li>
            </ul>
            <p className={styles.meta}>Демод жил, хувийн бүртгэл нь баталгаажсан {declarations.length} мэдүүлэг багтсан.</p>
          </section>

          <section id="sources" className={styles.section}>
            <h2>Эх сурвалжийн бүртгэл</h2>
            <ul className={styles.recordList}>
              {sourceOrder.map((source) => (
                <li key={source.id}>
                  <div className={styles.sourceRow}>
                    <div>
                      <p className={styles.meta}>{source.publisher}</p>
                      <h3>{source.title}</h3>
                      {source.locator && <p className={styles.meta}>{source.locator}</p>}
                    </div>
                    <SourceButton source={source} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="corrections" className={styles.section}>
            <h2>Залруулга</h2>
            <p>Залруулгад бүртгэлийн холбоос, санал зөрсөн мэдээлэл, шинэ эх сурвалжийн холбоос болон баримтын хуудас эсвэл мөрийг тэмдэглэнэ. Баталгаажсан өөрчлөлтийг өмнөх утга, зассан огноо, үндэслэлтэй нь бүртгэнэ.</p>
          </section>
        </div>

        <aside className={styles.stack} aria-label="Бүртгэлийн тайлбар">
          <section className={styles.panel}>
            <h2>Бүртгэлийн тэмдэглэгээ</h2>
            <ul className={styles.recordList}>
              <li><h3>Мэдээлэл цуглуулаагүй</h3><p>Уг үзүүлэлтийн бүртгэлийг демод оруулаагүй.</p></li>
              <li><h3>Эх сурвалжид дурдаагүй</h3><p>Шалгасан баримтад уг талбарын утга байхгүй.</p></li>
              <li><h3>Санал өгөөгүй</h3><p>Нэрийн бүртгэлд тухайн саналын сонголтыг ингэж тэмдэглэсэн.</p></li>
            </ul>
          </section>
          <section className={styles.panel}>
            <h2>Баримтыг шалгах</h2>
            <p>«Эх сурвалж» товчоос нийтэлсэн байгууллага, огноо, баримтын хуудас болон бидний шалгасан огноог харна.</p>
            <Link className={styles.textLink} href="/members">Гишүүдийн бүртгэл</Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
