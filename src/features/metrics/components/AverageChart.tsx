import { averageTop, lineSegments, plotOf, spanOf, yOf } from '../model/chartGeometry'
import type { EvolutionView, PeriodView } from '../model/evolutionView'
import { ChartFrame } from './ChartFrame'
import styles from './AverageChart.module.css'

const BLOCKS = [
  { block: 'PREVIOUS', key: 'previous', className: styles.previous },
  { block: 'RECENT', key: 'recent', className: styles.recent },
] as const

export function AverageChart({ view, width }: { view: EvolutionView; width: number }) {
  const { periods, trend } = view
  const plot = plotOf(width, periods.length)
  const averages = trend.kind === 'verdict' ? trend.blockAverages : null
  const top = averageTop(periods, averages ?? undefined)
  const point = (index: number, { errorsPerClass }: PeriodView) =>
    `${String(plot.center(index))} ${String(yOf(errorsPerClass ?? 0, top))}`
  const segments = lineSegments(
    periods.map(({ errorsPerClass, inProgress }) => ({ value: errorsPerClass, inProgress })),
  )

  return (
    <ChartFrame view={view} width={width} top={top} description={view.descriptions.average}>
      {averages &&
        BLOCKS.map(({ block, key, className }) => {
          const span = spanOf(periods, (period) => period.block === block)
          if (!span) return null
          const y = yOf(averages[key], top)
          return (
            <line
              key={block}
              data-mark="block"
              {...plot.block(span)}
              y1={y}
              y2={y}
              className={className}
            />
          )
        })}
      {segments.map(({ indices, dashed }) => (
        <path
          key={indices[0]}
          d={indices
            .map((index, position) => {
              const period = periods[index]
              return period ? `${position === 0 ? 'M' : 'L'}${point(index, period)}` : ''
            })
            .join(' ')}
          className={dashed ? styles.pending : styles.line}
        />
      ))}
      {periods.map(
        (period, index) =>
          period.errorsPerClass !== null && (
            <circle
              key={period.id}
              data-mark={period.inProgress ? 'open-point' : 'point'}
              cx={plot.center(index)}
              cy={yOf(period.errorsPerClass, top)}
              r={period.inProgress ? 5 : 4}
              className={period.inProgress ? styles.open : styles.point}
            />
          ),
      )}
    </ChartFrame>
  )
}
