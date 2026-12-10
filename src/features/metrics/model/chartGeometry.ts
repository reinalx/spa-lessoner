export const CHART = {
  height: 204,
  top: 28,
  baseline: 176,
  axisWidth: 34,
  tickY: 196,
} as const

const PLOT_HEIGHT = CHART.baseline - CHART.top
const BLOCK_INSET = 4
const GAP_INSET = 3
const WIDEST_BAR = 12
const SHORTEST_BAR = 2
const WEEK_LABEL_STEP = 4
const ROOM_FOR_LABEL = 40

export type Measure = 'average' | 'bars'

export interface Span {
  first: number
  last: number
}

export interface Segment {
  indices: number[]
  dashed: boolean
}

export function plotOf(width: number, count: number) {
  const plot = Math.max(0, width - CHART.axisWidth)
  const column = count > 0 ? plot / count : 0
  const left = (index: number) => column * index
  return {
    width: plot,
    column,
    left,
    center: (index: number) => left(index) + column / 2,
    indexAt: (x: number) =>
      column > 0 ? Math.min(count - 1, Math.max(0, Math.floor(x / column))) : 0,
    gap: (index: number) => ({ x: left(index) + GAP_INSET, width: column - 2 * GAP_INSET }),
    band: ({ first, last }: Span) => ({ x: left(first), width: column * (last - first + 1) }),
    block: ({ first, last }: Span) => ({
      x1: left(first) + BLOCK_INSET,
      x2: left(last + 1) - BLOCK_INSET,
    }),
    bars: (index: number) => {
      const width = Math.min(WIDEST_BAR, (column - 8) / 2)
      const middle = left(index) + column / 2
      return { width, errors: middle - width - 1, improvements: middle + 1 }
    },
  }
}

export function scaleTop(measure: Measure, values: readonly number[]): number {
  const highest = Math.max(0, ...values)
  const averageStep = 4
  const barStep = highest <= 16 ? 8 : 30
  const step = measure === 'average' ? averageStep : barStep
  return Math.max(step, Math.ceil(highest / step) * step)
}

export function averageTop(
  periods: readonly { errorsPerClass: number | null }[],
  blockAverages?: { previous: number; recent: number },
): number {
  return scaleTop('average', [
    ...periods.map(({ errorsPerClass }) => errorsPerClass ?? 0),
    ...(blockAverages ? [blockAverages.previous, blockAverages.recent] : []),
  ])
}

export function yOf(value: number, top: number): number {
  return CHART.baseline - (PLOT_HEIGHT * value) / top
}

export function barOf(value: number, top: number) {
  const height = Math.max(SHORTEST_BAR, (PLOT_HEIGHT * value) / top)
  return { y: CHART.baseline - height, height }
}

export function spanOf<T>(items: readonly T[], matches: (item: T) => boolean): Span | null {
  const first = items.findIndex(matches)
  if (first === -1) return null
  return { first, last: items.findLastIndex(matches) }
}

export function lineSegments(
  points: readonly { value: number | null; inProgress: boolean }[],
): Segment[] {
  const segments: Segment[] = []
  points.forEach((point, index) => {
    const before = points[index - 1]
    if (!before || point.value === null || before.value === null) return
    const dashed = point.inProgress || before.inProgress
    const open = segments.at(-1)
    if (open?.dashed === dashed && open.indices.at(-1) === index - 1) {
      open.indices.push(index)
    } else {
      segments.push({ indices: [index - 1, index], dashed })
    }
  })
  return segments
}

export function axisLabels(count: number, column: number, byWeeks: boolean) {
  const last = count - 1
  return Array.from({ length: count }, (_, index) => index)
    .filter(
      (index) =>
        !byWeeks ||
        index === last ||
        (index % WEEK_LABEL_STEP === 0 && (last - index) * column >= ROOM_FOR_LABEL),
    )
    .map((index) => {
      const pinned = byWeeks && index === 0 && column < ROOM_FOR_LABEL
      return pinned
        ? { index, x: 2, anchor: 'start' as const }
        : { index, x: column * index + column / 2, anchor: 'middle' as const }
    })
}
