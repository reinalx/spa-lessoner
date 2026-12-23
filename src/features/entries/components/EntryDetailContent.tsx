import { useCallback, useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { cx, EXIT_MS, usePresence, useToast } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useCloseEntryDetail } from '../hooks/useCloseEntryDetail'
import { useDeleteEntry } from '../hooks/useDeleteEntry'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import type { EntryClassSlot } from '../model/entryClassSlot'
import type { EntryReviewSlot } from '../model/entryReviewSlot'
import type { EntryDetailView as EntryDetailData } from '../model/entryDetail'
import { useEntryListContext } from '../model/entryListContext'
import { flattenEntryPages } from '../model/entryList'
import { neighbours } from '../model/entryNeighbours'
import { entryDetailPath } from '../paths'
import { DiscardDialog } from './DiscardDialog'
import { EntryDetailEditor, type EditFocus } from './EntryDetailEditor'
import { EntryDetailFrame } from './EntryDetailFrame'
import { EntryDetailView } from './EntryDetailView'
import styles from './EntryDetail.module.css'

const SAVED_NOTICE_MS = 5000

const samePhrases = (before: Entry, after: Entry) =>
  before.originalText === after.originalText && before.correctedText === after.correctedText

interface EntryDetailContentProps {
  detail: EntryDetailData
  desktop: boolean
  renderClass?: EntryClassSlot
  renderReview?: EntryReviewSlot
}

export function EntryDetailContent({
  detail,
  desktop,
  renderClass,
  renderReview,
}: EntryDetailContentProps) {
  const { entry } = detail
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const toast = useToast()
  const deleteEntry = useDeleteEntry()
  const list = useEntryListContext()
  const [editing, setEditing] = useState<EditFocus | null>(null)
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loadingNext, setLoadingNext] = useState(false)
  const dirty = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty.current && currentLocation.pathname !== nextLocation.pathname,
  )
  const discarding = confirmingCancel || blocker.state === 'blocked'
  const discardShown = usePresence(discarding, EXIT_MS.dialog)
  const around = neighbours(list.entries, entry.id)
  const loadsMore = around.isLast && list.hasNextPage

  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => {
      setSaved(false)
    }, SAVED_NOTICE_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [saved])

  const setDirty = useCallback((value: boolean) => {
    dirty.current = value
  }, [])

  const close = useCloseEntryDetail()

  const closeGone = () => {
    dirty.current = false
    toast.show({ message: 'Esta entrada ya no existe.' })
    void navigate({ pathname: '/', search: location.search }, { replace: true })
  }

  const open = (id: string) => {
    void navigate(entryDetailPath(id), { replace: true, state: location.state as unknown })
  }

  const goNext = async () => {
    if (around.next) {
      open(around.next)
      return
    }
    if (!loadsMore) return
    setLoadingNext(true)
    try {
      const result = await list.fetchNextPage()
      const all = flattenEntryPages(result.data?.pages ?? [])
      const next = all[all.findIndex((item) => item.id === entry.id) + 1]
      if (next) open(next.id)
    } finally {
      setLoadingNext(false)
    }
  }

  const finishEditing = (savedEntry?: Entry) => {
    if (savedEntry) {
      queryClient.setQueryData<EntryDetailData>(entriesQueryKeys.detail(entry.id), (old) => ({
        classSession: old?.classSession ?? detail.classSession,
        // Changing a sentence starts its review over; anything else keeps it.
        review: samePhrases(entry, savedEntry) ? (old?.review ?? detail.review) : null,
        entry: savedEntry,
      }))
      setSaved(true)
    }
    setEditing(null)
  }

  const cancelEditing = () => {
    if (dirty.current) setConfirmingCancel(true)
    else setEditing(null)
  }

  const keepEditing = () => {
    setConfirmingCancel(false)
    if (blocker.state === 'blocked') blocker.reset()
  }

  const discard = () => {
    if (confirmingCancel) {
      setConfirmingCancel(false)
      setEditing(null)
    } else if (blocker.state === 'blocked') {
      blocker.proceed()
    }
  }

  return (
    <EntryDetailFrame
      desktop={desktop}
      entryId={entry.id}
      label={editing ? 'Editar entrada' : 'Detalle de la entrada'}
      onClose={editing ? cancelEditing : close}
    >
      {editing ? (
        <EntryDetailEditor
          entry={entry}
          focus={editing}
          desktop={desktop}
          paused={discarding}
          onCancel={cancelEditing}
          onSaved={finishEditing}
          onUnchanged={() => {
            finishEditing()
          }}
          onGone={closeGone}
          onDirtyChange={setDirty}
        />
      ) : (
        <EntryDetailView
          detail={detail}
          desktop={desktop}
          renderClass={renderClass}
          renderReview={renderReview}
          paused={discarding}
          navigation={{
            canGoPrevious: around.previous !== undefined,
            canGoNext: (around.next !== undefined || loadsMore) && !loadingNext,
            onPrevious: () => {
              if (around.previous) open(around.previous)
            },
            onNext: () => void goNext(),
          }}
          notice={
            saved && (
              <p role="status" className={cx(styles.notice, styles.saved)}>
                Cambios guardados
              </p>
            )
          }
          onClose={close}
          onDelete={() => {
            deleteEntry(entry)
          }}
          onEdit={(focus = 'explanation') => {
            setSaved(false)
            setEditing(focus)
          }}
        />
      )}
      {discardShown && (
        <DiscardDialog
          open={discarding}
          insidePanel={desktop}
          onKeepEditing={keepEditing}
          onDiscard={discard}
        />
      )}
    </EntryDetailFrame>
  )
}
