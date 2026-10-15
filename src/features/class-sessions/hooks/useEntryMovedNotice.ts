import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { useToast } from '@/shared/ui'
import { editEntry, type Entry } from '@/features/entries'
import { displayTitle } from '../model/classSession'
import { classSessionPath } from '../paths'
import { cachedSession } from './useClassSessionLabel'

export function useEntryMovedNotice() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()

  const titleOf = (id: string | null) => {
    const session = id === null ? undefined : cachedSession(queryClient, id)
    return session && displayTitle(session)
  }

  return (saved: Entry, movedFrom: string | null) => {
    const moved = saved.classSessionId !== null
    if (moved) void navigate(classSessionPath(saved.classSessionId ?? ''))

    const undo = async () => {
      try {
        await editEntry(saved.id, { classSession: { id: movedFrom } })
        invalidateDependentQueries(queryClient, 'entries')
        if (moved) void navigate(-1)
      } catch {
        toast.show({ message: 'No se ha podido deshacer el cambio.', tone: 'error' })
      }
    }

    toast.show({
      message: moved
        ? movedMessage(titleOf(saved.classSessionId))
        : removedMessage(titleOf(movedFrom)),
      action: { label: 'Deshacer', onClick: () => void undo() },
    })
  }
}

function movedMessage(title: string | undefined): string {
  return title ? `Movida a «${title}»` : 'Movida a otra clase'
}

function removedMessage(title: string | undefined): string {
  return title ? `Quitada de «${title}»` : 'Entrada sin clase'
}
