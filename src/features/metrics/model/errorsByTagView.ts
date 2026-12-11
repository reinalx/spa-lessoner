import { NO_TAG } from '@/features/entries'
import type { ErrorsByTag, TagErrors, TagTrend } from '../api/metricsApi'
import type { Verdict } from './summaryView'

export interface TagLinkView {
  key: string
  name: string
  label: string
  tagIds: string[]
}

export interface TopTag extends TagLinkView {
  position: number
  count: number
  unit: string
}

export interface ImprovedTag extends TagLinkView {
  before: number
  after: number
  phrase: string
}

export interface TagRow extends TagLinkView {
  muted: boolean
  count: number
  share: number
  verdict: Verdict | null
  before: string | null
}

export interface ErrorsByTagView {
  subtitle: string
  state: 'ranking' | 'noErrors' | 'noErrorsEither'
  empty: { title: string; detail: string | null } | null
  mostErrors: TopTag[]
  improvements: ImprovedTag[] | null
  noImprovement: string
  rows: TagRow[]
  hint: string
}

interface Labels {
  periodLabel: string
  comparisonLabel: string
  desktop: boolean
}

const VERDICTS: Record<TagTrend, Verdict> = {
  UP: { tone: 'worse', arrow: '↑', label: 'Sube' },
  DOWN: { tone: 'better', arrow: '↓', label: 'Baja' },
  SAME: { tone: 'neutral', arrow: '=', label: 'Estable' },
  NEW: { tone: 'new', label: 'Nueva' },
}

export function errorsByTagSubtitle(periodLabel: string, comparisonLabel: string | null): string {
  const compared = comparisonLabel === null ? '' : ` frente a ${comparisonLabel}`
  return `Errores por etiqueta · ${periodLabel}${compared}`
}

function errorsLabel(count: number): string {
  return count === 1 ? '1 error' : `${String(count)} errores`
}

function identity({ tag }: TagErrors) {
  const id = tag?.id ?? NO_TAG
  return { key: id, name: tag?.name ?? 'Sin etiqueta', tagIds: [id] }
}

function topTag(item: TagErrors, index: number): TopTag {
  const { name, ...link } = identity(item)
  const position = index + 1
  return {
    ...link,
    name,
    position,
    count: item.errors,
    unit: item.errors === 1 ? 'error' : 'errores',
    label: `${String(position)}.º ${name}: ${errorsLabel(item.errors)}. Ver sus registros`,
  }
}

function improvedTag(item: TagErrors): ImprovedTag {
  const link = identity(item)
  const before = item.previousErrors ?? 0
  const fewer = before - item.errors
  return {
    ...link,
    before,
    after: item.errors,
    phrase:
      item.errors === 0
        ? 'Ya no la fallas'
        : `${String(fewer)} ${fewer === 1 ? 'error' : 'errores'} menos`,
    label: `${link.name}: de ${String(before)} a ${String(item.errors)} errores. Ver sus registros`,
  }
}

function tagRows(tags: readonly TagErrors[], comparisonLabel: string): TagRow[] {
  const most = Math.max(1, ...tags.map(({ errors }) => errors))
  return tags.map((item) => {
    const link = identity(item)
    const { errors, previousErrors, trend } = item
    const compared =
      previousErrors === null ? '' : `, ${String(previousErrors)} en ${comparisonLabel}`
    return {
      ...link,
      muted: item.tag === null,
      count: errors,
      share: (errors / most) * 100,
      verdict: trend === null ? null : VERDICTS[trend],
      before: previousErrors === null ? null : `antes ${String(previousErrors)}`,
      label: `${link.name}: ${errorsLabel(errors)}${compared}. Ver sus registros`,
    }
  })
}

function emptyCard(
  state: ErrorsByTagView['state'],
  previousErrors: number | null,
  comparisonLabel: string,
): ErrorsByTagView['empty'] {
  if (state === 'ranking') return null
  if (state === 'noErrorsEither') return { title: 'Sin errores en este periodo', detail: null }
  return {
    title: 'Ningún error en este periodo',
    detail: `En ${comparisonLabel} apuntaste ${String(previousErrors)}.`,
  }
}

export function errorsByTagView(
  { errors, previousErrors, tags, mostErrors, mostImproved }: ErrorsByTag,
  { periodLabel, comparisonLabel, desktop }: Labels,
): ErrorsByTagView {
  const comparing = previousErrors !== null
  const noErrorsState = previousErrors ? 'noErrors' : 'noErrorsEither'
  const state = errors > 0 ? 'ranking' : noErrorsState
  const open = `${desktop ? 'Haz clic en' : 'Toca'} una para ver sus registros.`

  return {
    subtitle: errorsByTagSubtitle(periodLabel, comparing ? comparisonLabel : null),
    state,
    empty: emptyCard(state, previousErrors, comparisonLabel),
    mostErrors: state === 'ranking' ? mostErrors.map(topTag) : [],
    improvements: comparing && state !== 'noErrorsEither' ? mostImproved.map(improvedTag) : null,
    noImprovement: `Ninguna etiqueta ha bajado frente a ${comparisonLabel}.`,
    rows: state === 'ranking' ? tagRows(tags, comparisonLabel) : [],
    hint: comparing ? open : `Aún no hay un periodo anterior para comparar. ${open}`,
  }
}
