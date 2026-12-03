import { useCallback } from 'react'
import { NEW_CLASS_SESSION, type PrepareClass } from '@/features/entries'
import { useStartClassSession } from './useStartClassSession'

export function useStartClassOnSave(): PrepareClass {
  const { mutateAsync: start } = useStartClassSession()

  return useCallback(
    async (draft) => {
      if (draft.classSessionId !== NEW_CLASS_SESSION) return draft
      await start({ title: null, note: null, finishActive: false })
      return { ...draft, classSessionId: null }
    },
    [start],
  )
}
