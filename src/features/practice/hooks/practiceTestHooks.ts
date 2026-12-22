import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import {
  abandonPracticeTest,
  answerPracticeQuestion,
  getPracticeResult,
  getPracticeTest,
  startPracticeTest,
  type PracticeAnswerRequest,
  type PracticeTest,
} from '../api/practiceTestsApi'

const testKey = (id: string) => ['practice', 'tests', id] as const

function refreshSummary(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ['practice', 'summary'] })
}

// A query and not a mutation, so that mounting twice (StrictMode) shares a single request. The server
// answers with the test in progress when there is one, which makes repeating it harmless.
export function useStartPracticeTest() {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['practice', 'start'],
    queryFn: async () => {
      const test = await startPracticeTest(deviceTimeZone())
      queryClient.setQueryData(testKey(test.id), test)
      refreshSummary(queryClient)
      return test
    },
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
    networkMode: 'always',
  })
}

export function usePracticeTest(id: string) {
  return useQuery({
    queryKey: testKey(id),
    queryFn: () => getPracticeTest(id),
    meta: { dependsOn: ['entries'] },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    networkMode: 'always',
  })
}

export function usePracticeResult(id: string) {
  return useQuery({
    queryKey: ['practice', 'results', id],
    queryFn: () => getPracticeResult(id),
    meta: { dependsOn: ['entries'] },
    networkMode: 'always',
  })
}

export function useAnswerPracticeQuestion(testId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ questionId, request }: { questionId: string; request: PracticeAnswerRequest }) =>
      answerPracticeQuestion(testId, questionId, request),
    onSuccess: (result) => {
      queryClient.setQueryData<PracticeTest>(testKey(testId), result.test)
      refreshSummary(queryClient)
    },
    // Offline must fail and offer «Reintentar», not wait silently for the connection.
    networkMode: 'always',
    retry: 0,
  })
}

export function useAbandonPracticeTest(testId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => abandonPracticeTest(testId),
    onSuccess: (test) => {
      queryClient.setQueryData(testKey(testId), test)
      refreshSummary(queryClient)
    },
    networkMode: 'always',
    retry: 0,
  })
}
