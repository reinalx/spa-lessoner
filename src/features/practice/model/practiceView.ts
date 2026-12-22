import type { PracticeSummary } from '../api/practiceApi'

export type PracticeView = 'loading' | 'error' | 'inProgress' | 'empty' | 'upToDate' | 'due'

interface SummaryQuery {
  data: PracticeSummary | undefined
  isError: boolean
}

export function practiceView({ data, isError }: SummaryQuery): PracticeView {
  if (!data) return isError ? 'error' : 'loading'
  if (data.inProgressTest) return 'inProgress'
  if (data.totalEntries === 0) return 'empty'
  if (data.dueEntries === 0) return 'upToDate'
  return 'due'
}
