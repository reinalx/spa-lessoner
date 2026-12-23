import { useId } from 'react'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { PracticeListPage } from '../components/list/PracticeListPage'
import { PastTestRow, RowList } from '../components/progress/rows'
import { usePastTests } from '../hooks/practiceProgressHooks'
import { pastTestMonths, type PastTestMonth } from '../model/pastTestList'
import { pastTestsSummary, testsCount } from '../model/progressView'
import styles from '../components/list/PracticeList.module.css'

export function PastTestsPage() {
  const query = usePastTests()
  const pages = query.data?.pages ?? []
  const months = pastTestMonths(pages, deviceTimeZone())
  const latest = pages.at(-1)

  return (
    <PracticeListPage
      title="Repasos anteriores"
      query={query}
      list={
        latest && {
          total: latest.totalElements,
          loaded: months.reduce((loaded, { tests }) => loaded + tests.length, 0),
          subtitle: pastTestsSummary(latest.totalElements, latest.abandonedTests),
        }
      }
      loadingLabel="Cargando repasos"
      errorMessage="No se han podido cargar tus repasos."
    >
      {months.map((month) => (
        <Month key={month.month} month={month} />
      ))}
    </PracticeListPage>
  )
}

function Month({ month: { label, testCount, tests } }: { month: PastTestMonth }) {
  const id = useId()

  return (
    <section aria-labelledby={id} className={styles.month}>
      <h2 id={id} className={styles.monthTitle}>
        {label} · {testsCount(testCount)}
      </h2>
      <div className={styles.card}>
        <RowList>
          {tests.map((test) => (
            <PastTestRow key={test.id} test={test} />
          ))}
        </RowList>
      </div>
    </section>
  )
}
