import { useId, type ReactNode } from 'react'
import type { Measure } from '../model/chartGeometry'
import type { EvolutionView } from '../model/evolutionView'
import styles from './ChartLegend.module.css'

const WORDS = {
  WEEK: { each: 'Cada semana', block: 'Media de 4 semanas' },
  MONTH: { each: 'Cada mes', block: 'Media de 3 meses' },
} as const

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className={styles.item}>
      <svg aria-hidden="true" width={18} height={12} viewBox="0 0 18 12">
        {children}
      </svg>
      {label}
    </span>
  )
}

export function ChartLegend({ view, measure }: { view: EvolutionView; measure: Measure }) {
  const stripesId = useId()
  const words = WORDS[view.granularity]
  const average = measure === 'average'
  const inProgress = view.periods.some((period) => period.inProgress)
  const gaps = view.periods.some((period) => period.isGap)

  return (
    <div className={styles.legend}>
      {average ? (
        <>
          <Item label={words.each}>
            <line x1={1} y1={6} x2={17} y2={6} className={styles.line} />
            <circle cx={9} cy={6} r={3.5} fill="var(--color-ink)" />
          </Item>
          {view.trend.kind === 'verdict' && (
            <Item label={words.block}>
              <line x1={1} y1={6} x2={17} y2={6} className={styles.dashed} />
            </Item>
          )}
        </>
      ) : (
        <>
          <Item label="Errores">
            <rect x={4} y={1} width={10} height={10} rx={3} fill="var(--color-error)" />
          </Item>
          <Item label="Mejoras">
            <rect x={4} y={1} width={10} height={10} rx={3} fill="var(--color-improvement)" />
          </Item>
        </>
      )}
      {inProgress && (
        <Item label="En curso">
          {average ? (
            <circle cx={9} cy={6} r={4} className={styles.open} />
          ) : (
            <>
              <defs>
                <pattern
                  id={stripesId}
                  width={5}
                  height={5}
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line x1={0} y1={0} x2={0} y2={5} className={styles.stripe} />
                </pattern>
              </defs>
              <rect
                x={4}
                y={1}
                width={10}
                height={10}
                rx={3}
                fill={`url(#${stripesId})`}
                className={styles.striped}
              />
            </>
          )}
        </Item>
      )}
      {gaps && (
        <Item label="Sin clases">
          <rect x={3} y={1} width={12} height={10} rx={3} className={styles.gap} />
        </Item>
      )}
    </div>
  )
}
