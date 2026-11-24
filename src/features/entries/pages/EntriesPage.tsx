import type { ReactNode } from 'react'
import { Outlet, useMatch } from 'react-router'
import { DESKTOP_QUERY, EmptyState, LoadFailure, Skeleton, useMediaQuery } from '@/shared/ui'
import { EntryList } from '../components/EntryList'
import { EntryLogCardSkeletons } from '../components/EntryLogSkeletons'
import { EntryLogTable } from '../components/EntryLogTable'
import type { Entry } from '../api/entriesApi'
import { useEntryList } from '../hooks/useEntryList'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { EntryListContext } from '../model/entryListContext'
import { flattenEntryPages } from '../model/entryList'
import { ENTRY_DETAIL_PATH } from '../paths'
import styles from './EntriesPage.module.css'

interface EntriesPageProps {
  renderClassField?: ClassFieldSlot
  emptyAction?: ReactNode
  banner?: ReactNode
}

export function EntriesPage({ renderClassField, emptyAction, banner }: EntriesPageProps) {
  const list = useEntryList()
  const entries = list.data ? flattenEntryPages(list.data.pages) : []
  const context: EntryListContext = {
    entries,
    hasNextPage: list.hasNextPage,
    fetchNextPage: () => list.fetchNextPage(),
  }

  return (
    <div className={styles.page}>
      {banner}
      <Entries
        list={list}
        entries={entries}
        renderClassField={renderClassField}
        emptyAction={emptyAction}
      />
      <Outlet context={context} />
    </div>
  )
}

interface EntriesProps extends Omit<EntriesPageProps, 'banner'> {
  list: ReturnType<typeof useEntryList>
  entries: readonly Entry[]
}

function Entries({ list, entries, renderClassField, emptyAction }: EntriesProps) {
  const { data } = list
  const selectedId = useMatch(ENTRY_DETAIL_PATH)?.params.id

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
      entries={entries}
      selectedId={selectedId}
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
