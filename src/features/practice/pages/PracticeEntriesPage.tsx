import { PracticeListPage } from '../components/list/PracticeListPage'
import { MasteredRow, RowList, StrugglingRow } from '../components/progress/rows'
import type { PracticeEntryFilter } from '../api/practiceProgressApi'
import { usePracticeEntries } from '../hooks/practiceProgressHooks'
import { entriesCount } from '../model/progressView'
import styles from '../components/list/PracticeList.module.css'

const LISTS = {
  STRUGGLING: {
    title: 'Se te resisten',
    label: 'Entradas que se te resisten',
    Row: StrugglingRow,
    note: 'Las que has fallado dos veces o más. Cuando una llega al nivel 4, sale de aquí.',
  },
  MASTERED: {
    title: 'Dominadas',
    label: 'Entradas dominadas',
    Row: MasteredRow,
    note: 'Vuelven a los 60 días para comprobar que no se te han olvidado. Si fallas una, vuelve al nivel 1.',
  },
} as const

export function PracticeEntriesPage({ filter }: { filter: PracticeEntryFilter }) {
  const query = usePracticeEntries(filter)
  const { title, label, Row, note } = LISTS[filter]
  const pages = query.data?.pages ?? []
  const entries = [
    ...new Map(pages.flatMap((page) => page.items).map((entry) => [entry.entryId, entry])).values(),
  ]
  const latest = pages.at(-1)

  return (
    <PracticeListPage
      title={title}
      query={query}
      list={
        latest && {
          total: latest.totalElements,
          loaded: entries.length,
          subtitle: entriesCount(latest.totalElements),
        }
      }
      loadingLabel="Cargando entradas"
      errorMessage="No se han podido cargar tus entradas."
    >
      <div className={styles.entries}>
        <div className={styles.card}>
          <RowList label={label}>
            {entries.map((entry) => (
              <Row key={entry.entryId} entry={entry} />
            ))}
          </RowList>
        </div>
        <p className={styles.note}>{note}</p>
      </div>
    </PracticeListPage>
  )
}
