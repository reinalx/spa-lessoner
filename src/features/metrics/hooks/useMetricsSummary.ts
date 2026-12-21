import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMetricsSummary } from '../api/metricsApi'
import { deviceTimeZone, todayIn } from '@/shared/format/deviceDate'
import { rangesFor, type PeriodChoice } from '../model/periods'

export function useMetricsSummary(choice: PeriodChoice) {
  const timeZone = deviceTimeZone()
  const today = todayIn(timeZone, new Date())
  const { period, comparison } = rangesFor(choice, today)
  const query = {
    from: period.from,
    to: period.to,
    compareFrom: comparison.from,
    compareTo: comparison.to,
    timeZone,
  }
  const summary = useQuery({
    queryKey: ['metrics', 'summary', query],
    queryFn: () => getMetricsSummary(query),
    meta: { dependsOn: ['entries'] },
    placeholderData: keepPreviousData,
  })

  return { summary, query, today, period, comparison, timeZone }
}
