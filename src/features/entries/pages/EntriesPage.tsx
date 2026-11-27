import { useState, type ReactNode } from 'react'
import { Outlet, useMatch } from 'react-router'
import { DESKTOP_QUERY, EmptyState, LoadFailure, Skeleton, useMediaQuery } from '@/shared/ui'
import { ActiveFilters } from '../components/ActiveFilters'
import { EntryFilterBar } from '../components/EntryFilterBar'
import { EntryList } from '../components/EntryList'
import { EntryLogCardSkeletons } from '../components/EntryLogSkeletons'
import { EntryLogTable } from '../components/EntryLogTable'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import { NoMatchingEntries } from '../components/NoMatchingEntries'
import { NoSearchMatches } from '../components/NoSearchMatches'
import { useEntryCriteria } from '../hooks/useEntryCriteria'
import { useEntryList } from '../hooks/useEntryList'
import { useLastDefined } from '../hooks/useLastDefined'
import { usePruneMissingFilters } from '../hooks/usePruneMissingFilters'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import { entryCountLabel } from '../model/entryFilterLabels'
import { activeFilters } from '../model/entryFilters'
import { highlightsByEntry } from '../model/entryHighlights'
import { useEntryFilters } from '../model/entryFiltersStore'
import type { EntryListContext } from '../model/entryListContext'
import { flattenEntryPages } from '../model/entryList'
import { ENTRY_DETAIL_PATH } from '../paths'
import styles from './EntriesPage.module.css'

interface EntriesPageProps {
  renderClassField?: ClassFieldSlot
  classFilter?: ClassFilterSlot
  emptyAction?: ReactNode
  banner?: ReactNode
}

export function EntriesPage({
  renderClassField,
  classFilter,
  emptyAction,
  banner,
}: EntriesPageProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { filters, clear } = useEntryFilters()
  usePruneMissingFilters()
  const criteria = useEntryCriteria(filters)
  const list = useEntryList(criteria)
  const shownQuery = useShownValue(criteria.q, !list.isPlaceholderData)
  const searching = shownQuery !== undefined
  const filtered = activeFilters(filters).length > 0
  const total = list.data?.pages[0]?.totalElements
  const count = useLastDefined(total)
  const noSearchMatches = searching && total === 0
  const noMatching = !searching && filtered && total === 0
  const entries = list.data ? flattenEntryPages(list.data.pages) : []
  const highlights = list.data ? highlightsByEntry(list.data.pages) : undefined
  const context: EntryListContext = {
    entries,
    hasNextPage: list.hasNextPage,
    fetchNextPage: () => list.fetchNextPage(),
  }

  return (
    <div className={styles.page}>
      {classFilter &&
        (desktop ? (
          <EntryFilterBar classFilter={classFilter} count={count} />
        ) : (
          <ActiveFilters classFilter={classFilter} count={count} />
        ))}
      {searching && !filtered && !desktop && count !== undefined && total !== 0 && (
        <p role="status" className={styles.count}>
          {entryCountLabel(count)}
        </p>
      )}
      {!searching && !noMatching && banner}
      {noSearchMatches ? (
        <NoSearchMatches query={shownQuery} onClearFilters={filtered ? clear : undefined} />
      ) : noMatching ? (
        <NoMatchingEntries onClear={clear} />
      ) : (
        <Entries
          list={list}
          entries={entries}
          highlights={highlights}
          renderClassField={renderClassField}
          emptyAction={emptyAction}
        />
      )}
      <Outlet context={context} />
    </div>
  )
}

function useShownValue<T>(value: T, settled: boolean): T {
  const [shown, setShown] = useState(value)
  if (settled && shown !== value) setShown(value)
  return settled ? value : shown
}

interface EntriesProps extends Omit<EntriesPageProps, 'banner' | 'classFilter'> {
  list: ReturnType<typeof useEntryList>
  entries: readonly Entry[]
  highlights?: ReadonlyMap<string, EntryHighlight>
}

function Entries({ list, entries, highlights, renderClassField, emptyAction }: EntriesProps) {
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
      highlights={highlights}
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
