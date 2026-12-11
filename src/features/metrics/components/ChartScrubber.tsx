import { useRef, type PointerEvent } from 'react'
import { averageTop, plotOf, yOf, type Measure } from '../model/chartGeometry'
import type { EvolutionView } from '../model/evolutionView'
import styles from './ChartScrubber.module.css'

const DRAG_THRESHOLD = 6

interface ChartScrubberProps {
  view: EvolutionView
  width: number
  measure: Measure
  selected: string | null
  onSelect: (id: string | null) => void
}

export function ChartScrubber({ view, width, measure, selected, onSelect }: ChartScrubberProps) {
  const press = useRef<{ x: number; y: number; dragging: boolean } | null>(null)
  const dragged = useRef(false)
  const { periods } = view
  const plot = plotOf(width, periods.length)
  const index = periods.findIndex(({ id }) => id === selected)
  const marked = periods[index]
  const top = averageTop(
    periods,
    view.trend.kind === 'verdict' ? view.trend.blockAverages : undefined,
  )

  const start = (event: PointerEvent) => {
    press.current = { x: event.clientX, y: event.clientY, dragging: false }
    dragged.current = false
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const current = press.current
    if (!current) return
    if (!current.dragging) {
      const across = Math.abs(event.clientX - current.x)
      if (across < DRAG_THRESHOLD || across < Math.abs(event.clientY - current.y)) return
      // Captured only once it is a drag: capturing on press would steal the tap from the buttons.
      event.currentTarget.setPointerCapture(event.pointerId)
      current.dragging = true
      dragged.current = true
    }
    const under =
      periods[plot.indexAt(event.clientX - event.currentTarget.getBoundingClientRect().left)]
    if (under && under.id !== selected) onSelect(under.id)
  }
  const end = () => {
    press.current = null
  }

  return (
    <>
      {marked && (
        <span
          aria-hidden="true"
          data-mark="guide"
          className={styles.guide}
          style={{ transform: `translateX(${String(plot.center(index))}px)` }}
        />
      )}
      {marked && measure === 'average' && marked.errorsPerClass !== null && (
        <span
          aria-hidden="true"
          data-mark="spot"
          className={styles.spot}
          style={{
            transform: `translate(${String(plot.center(index))}px, ${String(yOf(marked.errorsPerClass, top))}px)`,
          }}
        />
      )}
      <div
        role="group"
        aria-label="Toca un periodo para ver sus cifras"
        className={styles.columns}
        style={{
          width: plot.width,
          gridTemplateColumns: `repeat(${String(periods.length)}, minmax(0, 1fr))`,
        }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={end}
      >
        {periods.map(({ id, accessibleLabel }) => (
          <button
            key={id}
            type="button"
            className={styles.column}
            aria-label={accessibleLabel}
            aria-pressed={id === selected}
            onClick={(event) => {
              // A drag may end in a click; keyboard clicks have no detail and always count.
              if (dragged.current && event.detail > 0) return
              onSelect(id === selected ? null : id)
            }}
          />
        ))}
      </div>
    </>
  )
}
