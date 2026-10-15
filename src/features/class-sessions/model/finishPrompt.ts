import type { Entry } from '@/features/entries'
import { describeStartedLine, elapsedSince, formatClockTime, formatDuration } from './time'

interface FinishPromptInput {
  startedAt: string
  entries: readonly Entry[] | undefined
  now: number
  forgotten: boolean
}

function entriesLabel(count: number): string {
  return count === 1 ? '1 entrada' : `${count.toString()} entradas`
}

function writtenDown(count: number): string {
  return count === 0 ? 'no has apuntado nada' : `has apuntado ${entriesLabel(count)}`
}

function pendingText(entries: readonly Entry[]): string {
  const pending = entries.filter(({ pending }) => pending).length
  const count = entriesLabel(entries.length)
  if (entries.length === 0) return 'No has apuntado nada. Contará como una clase sin errores.'
  if (pending === 0) {
    return entries.length === 1
      ? 'Has apuntado 1 entrada, completa.'
      : `Has apuntado ${count}, todas completas.`
  }
  return pending === 1
    ? `Has apuntado ${count}; 1 está pendiente de completar. Podrás completarla después.`
    : `Has apuntado ${count}; ${pending.toString()} están pendientes de completar. Podrás completarlas después.`
}

function forgottenText({ startedAt, entries, now }: FinishPromptInput): string {
  const started = describeStartedLine(startedAt, now)
  const lead = entries ? `${started} y ${writtenDown(entries.length)}.` : `${started}.`
  const ends = `Terminará ahora, a las ${formatClockTime(now)}, así que durará ${formatDuration(elapsedSince(startedAt, now))}.`
  return `${lead} ${ends}`
}

export function finishPrompt(input: FinishPromptInput): string {
  if (input.forgotten) return forgottenText(input)
  if (!input.entries) return 'Podrás completar después lo que haya quedado pendiente.'
  return pendingText(input.entries)
}
