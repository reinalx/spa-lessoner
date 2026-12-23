import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { BackLink, DESKTOP_QUERY, Icon, useMediaQuery, useOnVisible } from '@/shared/ui'
import { PRACTICE_PATH } from '../../paths'
import { ListFailure } from '../progress/ListFailure'
import { ListSkeleton } from './ListSkeleton'
import styles from './PracticeList.module.css'

export interface ListQuery {
  isError: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  fetchNextPage: () => unknown
  refetch: () => unknown
}

interface PracticeListPageProps {
  title: string
  query: ListQuery
  // Undefined until the first page arrives.
  list: { total: number; loaded: number; subtitle: string } | undefined
  loadingLabel: string
  errorMessage: string
  children: ReactNode
}

export function PracticeListPage({
  title,
  query,
  list,
  loadingLabel,
  errorMessage,
  children,
}: PracticeListPageProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  if (list?.total === 0) return <Navigate to={PRACTICE_PATH} replace />

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {desktop ? (
          <BackLink to={PRACTICE_PATH} origin="fromTests" variant="text">
            <Icon name="back" size={18} />
            Tests
          </BackLink>
        ) : (
          <BackLink
            to={PRACTICE_PATH}
            origin="fromTests"
            variant="icon"
            aria-label="Volver a Tests"
          >
            <Icon name="back" size={24} strokeWidth={2.25} />
          </BackLink>
        )}
        <div className={styles.heading}>
          <h1 className={styles.title}>{title}</h1>
          {list && <span className={styles.subtitle}>{list.subtitle}</span>}
        </div>
      </header>
      <div className={styles.body}>
        {!list && !query.isError && <ListSkeleton label={loadingLabel} rows={5} />}
        {!list && query.isError && (
          <ListFailure message={errorMessage} onRetry={() => void query.refetch()} />
        )}
        {list && (
          <>
            {children}
            <ListEnd
              key={list.loaded}
              query={query}
              loadingLabel={loadingLabel}
              errorMessage={errorMessage}
            />
          </>
        )}
      </div>
    </div>
  )
}

function ListEnd({
  query,
  loadingLabel,
  errorMessage,
}: {
  query: ListQuery
  loadingLabel: string
  errorMessage: string
}) {
  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage()
  }
  const sentinel = useOnVisible(loadMore, { rootMargin: '200px' })

  if (query.isFetchingNextPage) return <ListSkeleton label={loadingLabel} rows={2} />
  if (query.isFetchNextPageError) {
    return <ListFailure message={errorMessage} onRetry={() => void query.fetchNextPage()} />
  }
  return query.hasNextPage ? <div ref={sentinel} aria-hidden="true" /> : null
}
