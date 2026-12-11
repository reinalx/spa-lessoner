import { useId } from 'react'
import { barOf, plotOf, scaleTop } from '../model/chartGeometry'
import type { EvolutionView } from '../model/evolutionView'
import { ChartFrame } from './ChartFrame'

const SERIES = [
  { key: 'errors', color: 'var(--color-error)' },
  { key: 'improvements', color: 'var(--color-improvement)' },
] as const

export function BarsChart({ view, width }: { view: EvolutionView; width: number }) {
  const { periods } = view
  const patternId = useId()
  const plot = plotOf(width, periods.length)
  const top = scaleTop(
    'bars',
    periods.flatMap(({ errors, improvements }) => [errors, improvements]),
  )

  return (
    <ChartFrame
      view={view}
      width={width}
      top={top}
      description={view.descriptions.bars}
      defs={
        <defs>
          {SERIES.map(({ key, color }) => (
            <pattern
              key={key}
              id={`${patternId}${key}`}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width={6} height={6} fill="var(--color-surface)" />
              <line x1={0} y1={0} x2={0} y2={6} stroke={color} strokeWidth={3} />
            </pattern>
          ))}
        </defs>
      }
    >
      {periods.map((period, index) => {
        if (period.isGap) return null
        const bars = plot.bars(index)
        return SERIES.map(({ key, color }) => (
          <rect
            key={`${period.id} ${key}`}
            data-mark={period.inProgress ? `striped-${key}` : key}
            x={bars[key]}
            width={bars.width}
            {...barOf(period[key], top)}
            rx={3}
            fill={period.inProgress ? `url(#${patternId}${key})` : color}
            stroke={period.inProgress ? color : 'none'}
            strokeWidth={1.5}
          />
        ))
      })}
    </ChartFrame>
  )
}
