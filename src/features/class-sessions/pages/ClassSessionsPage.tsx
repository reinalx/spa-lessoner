import { useMemo } from 'react'
import {
  Button,
  DESKTOP_QUERY,
  EmptyState,
  PullToRefresh,
  RefreshButton,
  useMediaQuery,
  useRefresh,
} from '@/shared/ui'
import { ClassSessionList } from '../components/ClassSessionList'
import { ClassSessionSkeletons } from '../components/ClassSessionSkeletons'
import { StartClassButton } from '../components/StartClassButton'
import { useClassSessionList } from '../hooks/useClassSessionList'
import { flattenPages, groupByMonth } from '../model/classSessionList'
import { deviceTimeZone } from '../model/time'
import styles from './ClassSessionsPage.module.css'

export function ClassSessionsPage() {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { refresh } = useRefresh(useClassSessionList().refetch)
  const content = (
    <>
      <StartClassButton on="mobile" />
      <Classes />
    </>
  )

  return (
    <div className={styles.page}>
      {desktop ? content : <PullToRefresh onRefresh={refresh}>{content}</PullToRefresh>}
    </div>
  )
}

export function ClassSessionsRefresh() {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { refresh, refreshing } = useRefresh(useClassSessionList().refetch)

  return desktop ? <RefreshButton refreshing={refreshing} onRefresh={refresh} /> : null
}

function Classes() {
  const list = useClassSessionList()
  const { data } = list
  const groups = useMemo(() => {
    if (!data) return []
    const { items, months } = flattenPages(data.pages)
    return groupByMonth(items, months, deviceTimeZone())
  }, [data])

  if (!data) return list.isError ? <LoadFailure onRetry={list.refetch} /> : <Loading />
  if (data.pages[0]?.totalElements === 0) {
    return (
      <EmptyState
        icon="classes"
        title="Aún no tienes clases"
        description="Cuando finalices una clase, aparecerá aquí."
      />
    )
  }
  return (
    <ClassSessionList
      groups={groups}
      hasMore={list.hasNextPage}
      loadingMore={list.isFetchingNextPage}
      loadMoreFailed={list.isFetchNextPageError}
      onLoadMore={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage()
      }}
    />
  )
}

function Loading() {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <div aria-busy="true">
      <span className="visually-hidden" role="status">
        Cargando tus clases…
      </span>
      <ClassSessionSkeletons count={3} variant={desktop ? 'table' : 'cards'} />
    </div>
  )
}

function LoadFailure({ onRetry }: { onRetry: () => unknown }) {
  return (
    <EmptyState
      icon="alert"
      title="No se han podido cargar tus clases."
      description="Revisa tu conexión y vuelve a intentarlo."
      action={
        <Button
          onClick={() => {
            void onRetry()
          }}
        >
          Reintentar
        </Button>
      }
    />
  )
}
