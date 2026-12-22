import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { useToast } from '@/shared/ui'
import { finishClassSession } from '../api/classSessionsApi'
import { activeClassSessionKey, type ClassSession } from '../model/classSession'
import { finishFailure } from '../model/finishFailure'
import { clearStillInClass } from '../model/stillInClass'
import { formatClockTime } from '../model/time'
import { ACTIVE_CLASS_SESSION_PATH, classSessionPath } from '../paths'

async function finishOrFindFinished(id: string): Promise<ClassSession | null> {
  try {
    return await finishClassSession(id)
  } catch (error) {
    if (finishFailure(error) === 'alreadyFinished') return null
    throw error
  }
}

export function useFinishClassSession() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const toast = useToast()

  return useMutation({
    mutationFn: finishOrFindFinished,
    networkMode: 'always',
    onSuccess: async (finished, id) => {
      // flushSync commits the new route before the cache changes: the class in progress screen
      // would otherwise see no active class and redirect to Clases.
      await navigate(classSessionPath(id), {
        replace: pathname === ACTIVE_CLASS_SESSION_PATH,
        flushSync: true,
      })
      queryClient.setQueryData<ClassSession | null>(activeClassSessionKey, null)
      invalidateDependentQueries(queryClient, 'class-sessions')
      clearStillInClass(id)
      if (finished?.endedAt) {
        toast.show({
          message: `Clase finalizada a las ${formatClockTime(finished.endedAt)}`,
          tone: 'success',
        })
      }
    },
  })
}
