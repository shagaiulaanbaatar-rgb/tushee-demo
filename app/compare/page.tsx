import { Suspense } from 'react'
import { Breadcrumb, Icon } from '@/components/ui'
import CompareView from './compare-view'
import styles from './detail.module.css'

export const metadata = { title: 'Гишүүдийг харьцуулах' }

export default function ComparePage() {
  return (
    <div className={styles.page}>
      <Breadcrumb items={[{ label: 'Харьцуулах' }]} />
      <header className={styles.compareHeader}>
        <p className={styles.kicker}><Icon name="scale" size={17} /> Гишүүдийн мэдээлэл</p>
        <h1 className={styles.title}>Гишүүдийг харьцуулах</h1>
        <p className={styles.intro}>Хоёр гишүүнийг сонгож, ижил хуралдааны ирц болон нэрийн саналын бүртгэлийг харна уу.</p>
      </header>
      <Suspense fallback={<p className={styles.missing}>Харьцуулалтын мэдээллийг уншиж байна.</p>}>
        <CompareView />
      </Suspense>
    </div>
  )
}
