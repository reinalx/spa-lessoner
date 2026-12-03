import { useState, type ReactNode } from 'react'
import { useMatch, useOutlet } from 'react-router'
import {
  cx,
  DESKTOP_QUERY,
  EmptyState,
  LoadFailure,
  PullToRefresh,
  RefreshButton,
  Skeleton,
  useMediaQuery,
  useRefresh,
} from '@/shared/ui'
import { ActiveFilters } from '../components/ActiveFilters'
import { EntryFilterBar } from '../components/EntryFilterBar'
import { EntryList } from '../components/EntryList'
import { EntryLogCardSkeletons } from '../components/EntryLogSkeletons'
import { EntryLogTable } from '../components/EntryLogTable'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import { NoMatchingEntries } from '../components/NoMatchingEntries'
import { NoSearchMatches } from '../components/NoSearchMatches'
import { useEntryCriteria } from '../hooks/useEntryCriteria'
import { useDetailPresence } from '../hooks/useDetailPresence'
import { useEntryList } from '../hooks/useEntryList'
import { usePruneMissingFilters } from '../hooks/usePruneMissingFilters'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import { entryCountStatus } from '../model/entryFilterLabels'
import { activeFilters } from '../model/entryFilters'
import { highlightsByEntry } from '../model/entryHighlights'
import { useEntryFilters } from '../model/entryFiltersStore'
import type { EntryListContext } from '../model/entryListContext'
import { flattenEntryPages } from '../model/entryList'
import { SPLIT_VIEW_QUERY } from '../model/splitView'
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
  const filtering = list.isPlaceholderData
  const shownQuery = useShownValue(criteria.q, !filtering)
  const searching = shownQuery !== undefined
  const filtered = useShownValue(activeFilters(filters).length > 0, !filtering)
  const total = list.data?.pages[0]?.totalElements
  const count = filtering ? undefined : total
  const noSearchMatches = searching && total === 0
  const noMatching = !searching && filtered && total === 0
  const entries = list.data ? flattenEntryPages(list.data.pages) : []
  const highlights = list.data ? highlightsByEntry(list.data.pages) : undefined
  const context: EntryListContext = {
    entries,
    hasNextPage: list.hasNextPage,
    fetchNextPage: () => list.fetchNextPage(),
  }
  const selectedId = useMatch(ENTRY_DETAIL_PATH)?.params.id
  const split = useMediaQuery(SPLIT_VIEW_QUERY) && selectedId !== undefined
  const detail = useDetailPresence(useOutlet(context))
  const { refresh, refreshing } = useRefresh(list.refetch)

  const content = (
    <>
      {classFilter &&
        (desktop ? (
          <EntryFilterBar
            classFilter={classFilter}
            count={count}
            filtering={filtering}
            refresh={<RefreshButton refreshing={refreshing} onRefresh={refresh} />}
          />
        ) : (
          <ActiveFilters classFilter={classFilter} count={count} filtering={filtering} />
        ))}
      {searching && !filtered && !desktop && total !== undefined && total !== 0 && (
        <p role="status" className={styles.count}>
          {entryCountStatus(count, filtering)}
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
          filtering={filtering}
          entries={entries}
          highlights={highlights}
          selectedId={selectedId}
          compact={split}
          renderClassField={renderClassField}
          emptyAction={emptyAction}
        />
      )}
    </>
  )

  return (
    <div className={cx(styles.page, split && styles.split)}>
      {desktop ? content : <PullToRefresh onRefresh={refresh}>{content}</PullToRefresh>}
      <div className={styles.detail} data-detail={detail.state} inert={detail.state === 'closing'}>
        {detail.element}
      </div>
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
  filtering: boolean
  entries: readonly Entry[]
  highlights?: ReadonlyMap<string, EntryHighlight>
  selectedId?: string
  compact: boolean
}

function Entries({
  list,
  filtering,
  entries,
  highlights,
  selectedId,
  compact,
  renderClassField,
  emptyAction,
}: EntriesProps) {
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
      entries={entries}
      stale={filtering}
      selectedId={selectedId}
      compact={compact}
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
