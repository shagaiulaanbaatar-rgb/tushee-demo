import { Suspense } from 'react'
import { Breadcrumb } from '@/components/ui'
import CompareView from './compare-view'
import styles from './compare.module.css'

export const metadata = { title: 'Гишүүдийг харьцуулах' }

export default function ComparePage() {
  return (
    <div className="container page">
      <Breadcrumb items={[{ label: 'Харьцуулах' }]} />
      <header className="page-heading">
        <h1>Гишүүдийг харьцуулах</h1>
        <p>Хуралдаанаа сонгоод хоёр гишүүний ирц, саналыг зэрэгцүүлж үзээрэй.</p>
      </header>
      <Suspense fallback={<p className={styles.loading}>Харьцуулалтын мэдээллийг уншиж байна.</p>}>
        <CompareView />
      </Suspense>
    </div>
  )
}
