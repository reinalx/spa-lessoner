import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import { DESKTOP_QUERY, EmptyState, LoadFailure, Skeleton, useMediaQuery } from '@/shared/ui'
import { EntryList } from '../components/EntryList'
import { EntryLogCardSkeletons } from '../components/EntryLogSkeletons'
import { EntryLogTable } from '../components/EntryLogTable'
import { useEntryList } from '../hooks/useEntryList'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { flattenEntryPages } from '../model/entryList'
import styles from './EntriesPage.module.css'

interface EntriesPageProps {
  renderClassField?: ClassFieldSlot
  emptyAction?: ReactNode
  banner?: ReactNode
}

export function EntriesPage({ renderClassField, emptyAction, banner }: EntriesPageProps) {
  return (
    <div className={styles.page}>
      {banner}
      <Entries renderClassField={renderClassField} emptyAction={emptyAction} />
      <Outlet />
    </div>
  )
}

function Entries({ renderClassField, emptyAction }: Omit<EntriesPageProps, 'banner'>) {
  const list = useEntryList()
  const { data } = list

  if (!data) {
    return list.isError ? (
      <LoadFailure
        variant="block"
        message="No se han podido cargar tus entradas."
        onRetry={() => {
          void list.refetch()
        }}
      />
    ) : (
      <Loading />
    )
  }
  if (data.pages[0]?.totalElements === 0) {
    return (
      <div className={styles.empty}>
        <EmptyState
          icon="edit"
          title="Aún no hay entradas"
          description="Equivocarse es parte de aprender. Apunta la primera en tu próxima clase."
          action={emptyAction}
        />
      </div>
    )
  }
  return (
    <EntryList
      entries={flattenEntryPages(data.pages)}
      hasMore={list.hasNextPage}
      loadingMore={list.isFetchingNextPage}
      loadMoreFailed={list.isFetchNextPageError}
      renderClassField={renderClassField}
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
        Cargando tus entradas…
      </span>
      {desktop ? (
        <EntryLogTable entries={[]} now={new Date()} skeletonRows={5} />
      ) : (
        <>
          <div className={styles.daySkeleton}>
            <Skeleton width="48px" height="14px" radius="6px" />
          </div>
          <EntryLogCardSkeletons count={3} />
        </>
      )}
    </div>
  )
}
