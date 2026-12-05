import { Breadcrumb } from '@/components/ui'
import { attendance, bills, declarations, formatDate, members, snapshot, term, votes } from '@/lib/data'
import styles from '../compare/detail.module.css'

export const metadata = { title: 'Аргачлал' }

export default function MethodologyPage() {
  const districtMembers = members.filter(({ mandate }) => mandate === 'district').length

  return (
    <div className={`${styles.page} ${styles.readingPage}`}>
      <Breadcrumb items={[{ label: 'Аргачлал' }]} />
      <header className={styles.hero}>
        <h1 className={styles.heroTitle}>Аргачлал</h1>
        <p className={styles.heroCopy}>Түшээ.mn нь {term} оны Улсын Их Хурлын сонгууль, гишүүдийн үйл ажиллагааны талаарх хараат бус лавлах юм.</p>
        <p className={styles.meta}>Мэдээлэл шалгасан огноо · {formatDate(snapshot)}</p>
      </header>

      <nav aria-label="Аргачлалын хэсгүүд" className={styles.sectionLinks}>
        <a href="#coverage">Хамрах хүрээ</a>
        <a href="#metrics">Үзүүлэлтийн утга</a>
        <a href="#corrections">Залруулга</a>
      </nav>

      <div className={styles.bodyGrid}>
        <section id="coverage" className={styles.section}>
          <h2>Хамрах хүрээ</h2>
          <p>УИХ-ын 126 суудлын 78 нь тойргийн, 48 нь нам, эвслийн жагсаалтын мандат юм. 2024 оны сонгуулийн дүнг анхны бүртгэлээр нь харуулж, дараах өөрчлөлтийг огноотой нь тэмдэглэнэ.</p>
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
            <li><strong>Мөрийн хөтөлбөр.</strong> Нам, эвслийн 2024 оны сонгуулийн хөтөлбөрийг тухайн нам, эвслийн нэрээр харуулна.</li>
            <li><strong>Ирц.</strong> Хоцорч ирсэн бүртгэлийг ирсэнд тооцно. Томилолт, чөлөө болон тасалсан ажиглалтыг эх сурвалжийн нэршлээр харуулна. Хэсэгчилсэн бүртгэлд ажигласан тоог харуулж, хугацааны нийт ирцийн хувийг алгасана.</li>
            <li><strong>Нэрийн санал.</strong> Гишүүний сонголтыг тухайн асуулгын нэрийн бүртгэлээс авна. «Санал өгөөгүй» гэдэг нь санал хураалтын бүртгэлд тийн тэмдэглэсэн утга юм.</li>
            <li><strong>Бүртгэгдсэн төсөл.</strong> Санаачлагчийн үүрэг нь баримтаар тогтоогдсон төслийг нэг удаа тоолно. Хамтарсан санаачилга уг тоонд багтана. Батлагдсан төсөлд огноо бүхий баталсан шийдвэр шаардана.</li>
            <li><strong>Хөрөнгө, орлогын мэдүүлэг.</strong> Тайлангийн жил нь мэдүүлэгт хамрагдсан хугацаа юм. Мэдүүлсэн огноо нь АТГ-д гаргасан өдрийг илэрхийлнэ.</li>
            <li><strong>Мэдээлэл цуглуулаагүй.</strong> Тухайн үзүүлэлтийн бүртгэлийг лавлахад хараахан оруулаагүй.</li>
          </ul>
          <p className={styles.meta}>Баталгаажсан хөрөнгө, орлогын мэдүүлэг · {declarations.length}</p>
        </section>

        <section id="corrections" className={styles.section}>
          <h2>Залруулга</h2>
          <p>Залруулгад бүртгэлийн холбоос, санал зөрсөн мэдээлэл, шинэ эх сурвалжийн холбоос болон баримтын хуудас эсвэл мөрийг тэмдэглэнэ. Баталгаажсан өөрчлөлтийг өмнөх утга, зассан огноо, үндэслэлтэй нь бүртгэнэ.</p>
        </section>
      </div>
    </div>
  )
}
