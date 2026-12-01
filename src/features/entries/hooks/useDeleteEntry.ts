import { useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { useCallback } from 'react'
import { matchPath, useLocation, useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/ApiError'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { EXIT_MS, prefersReducedMotion, useToast } from '@/shared/ui'
import { deleteEntry, restoreEntry, type Entry, type EntryPage } from '../api/entriesApi'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import { withoutEntry } from '../model/entryRemoval'
import { markLeaving, unmarkLeaving } from '../model/leavingEntries'
import { ENTRY_DETAIL_PATH } from '../paths'

const NOTICE_KEY = 'entry-deletion'
const UNDO_TIME = 6000
const GONE = 'Esta entrada ya no existe.'

function isGone(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404 && error.code === 'ENTRY_NOT_FOUND'
}

export function useDeleteEntry() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return useCallback(
    (entry: Entry) => {
      const detailOpen = matchPath(ENTRY_DETAIL_PATH, pathname)?.params.id === entry.id

      let leavingTimer: ReturnType<typeof setTimeout> | undefined
      let forgotten = false

      const forget = () => {
        forgotten = true
        queryClient.setQueriesData<InfiniteData<EntryPage>>(
          { queryKey: entriesQueryKeys.lists },
          (data) => data && withoutEntry(data, entry.id),
        )
        queryClient.removeQueries({ queryKey: entriesQueryKeys.detail(entry.id) })
        invalidateDependentQueries(queryClient, 'entries')
      }

      const leave = () => {
        if (detailOpen) void navigate('/', { replace: true })
        if (prefersReducedMotion()) {
          forget()
          return
        }
        markLeaving(entry.id)
        leavingTimer = setTimeout(() => {
          forget()
          unmarkLeaving(entry.id)
        }, EXIT_MS.collapse)
      }

      const stay = () => {
        clearTimeout(leavingTimer)
        unmarkLeaving(entry.id)
      }

      const undo = () => {
        stay()
        restoreEntry(entry.id).then(
          () => {
            invalidateDependentQueries(queryClient, 'entries')
          },
          (error: unknown) => {
            if (!forgotten) forget()
            toast.show(
              isGone(error)
                ? { key: NOTICE_KEY, message: GONE }
                : {
                    key: NOTICE_KEY,
                    tone: 'error',
                    message: 'No se ha podido deshacer. La entrada sigue eliminada.',
                    action: { label: 'Reintentar', onClick: undo },
                  },
            )
          },
        )
      }

      const remove = () => {
        deleteEntry(entry.id).then(
          () => {
            leave()
            toast.show({
              key: NOTICE_KEY,
              message: 'Entrada eliminada',
              action: { label: 'Deshacer', onClick: undo },
              duration: UNDO_TIME,
            })
          },
          (error: unknown) => {
            if (isGone(error)) {
              leave()
              toast.show({ message: GONE })
              return
            }
            toast.show({
              key: NOTICE_KEY,
              tone: 'error',
              message: 'No se ha podido eliminar. La entrada sigue ahí.',
              action: { label: 'Reintentar', onClick: remove },
            })
          },
        )
      }

      remove()
    },
    [queryClient, toast, navigate, pathname],
  )
}
