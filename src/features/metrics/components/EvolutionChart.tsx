import { cx } from '@/shared/ui'
import { useElementWidth } from '../hooks/useElementWidth'
import type { Measure } from '../model/chartGeometry'
import type { EvolutionView } from '../model/evolutionView'
import { AverageChart } from './AverageChart'
import { BarsChart } from './BarsChart'
import { ChartLegend } from './ChartLegend'
import { ChartScrubber } from './ChartScrubber'
import swap from './swap.module.css'
import styles from './EvolutionChart.module.css'

const MOBILE_WIDTH = 326

interface EvolutionChartProps {
  id: string
  view: EvolutionView
  measure: Measure
  selected: string | null
  onSelect: (id: string | null) => void
}

export function EvolutionChart({ id, view, measure, selected, onSelect }: EvolutionChartProps) {
  const [ref, width] = useElementWidth(MOBILE_WIDTH)
  const Chart = measure === 'average' ? AverageChart : BarsChart

  return (
    <div id={id} role="tabpanel" aria-label="Gráfica" className={styles.panel} ref={ref}>
      <div
        key={`${measure} ${view.granularity} ${view.selectionLabel}`}
        className={cx(styles.chart, swap.swap)}
      >
        <div className={styles.plot}>
          <Chart view={view} width={width} />
          <ChartScrubber
            view={view}
            width={width}
            measure={measure}
            selected={selected}
            onSelect={onSelect}
          />
        </div>
        <ChartLegend view={view} measure={measure} />
      </div>
    </div>
  )
}
