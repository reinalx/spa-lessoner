import type { ReactNode } from 'react'
import { CHART, axisLabels, plotOf, spanOf, yOf } from '../model/chartGeometry'
import type { EvolutionView } from '../model/evolutionView'
import styles from './ChartFrame.module.css'

interface ChartFrameProps {
  view: EvolutionView
  width: number
  top: number
  description: string
  defs?: ReactNode
  children: ReactNode
}

export function ChartFrame({ view, width, top, description, defs, children }: ChartFrameProps) {
  const { periods, granularity, selectionLabel } = view
  const plot = plotOf(width, periods.length)
  const selection = spanOf(periods, ({ inSelection }) => inSelection)
  const band = selection && plot.band(selection)

  return (
    <svg
      width={width}
      height={CHART.height}
      viewBox={`0 0 ${String(width)} ${String(CHART.height)}`}
      role="img"
      aria-label={description}
      className={styles.chart}
    >
      {defs}
      {band && (
        <>
          <rect x={band.x} y={0} width={band.width} height={CHART.baseline} rx={8} fill="#fff3b0" />
          <text x={band.x + band.width - 4} y={16} textAnchor="end" className={styles.strong}>
            {selectionLabel}
          </text>
        </>
      )}
      {[0, top / 2, top].map((tick) => (
        <g key={tick}>
          <line
            x1={0}
            x2={plot.width}
            y1={yOf(tick, top)}
            y2={yOf(tick, top)}
            className={styles.grid}
          />
          <text x={width} y={yOf(tick, top) + 4} textAnchor="end" className={styles.soft}>
            {tick}
          </text>
        </g>
      ))}
      {periods.map(
        (period, index) =>
          period.isGap && (
            <rect
              key={period.id}
              data-mark="gap"
              {...plot.gap(index)}
              y={CHART.top}
              height={CHART.baseline - CHART.top}
              rx={6}
              className={styles.gap}
            />
          ),
      )}
      {children}
      {axisLabels(periods.length, plot.column, granularity === 'WEEK').map(
        ({ index, x, anchor }) => (
          <text
            key={periods[index]?.id}
            x={x}
            y={CHART.tickY}
            textAnchor={anchor}
            className={periods[index]?.inSelection ? styles.strong : styles.soft}
          >
            {periods[index]?.axisLabel}
          </text>
        ),
      )}
    </svg>
  )
}
