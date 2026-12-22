import type { PracticeQuestion } from '../api/practiceTestsApi'

export const MAX_ELAPSED_MS = 3_600_000

const SUCCESS_TITLES = ['¡Bien!', '¡Eso es!', '¡Perfecto!']

export function questionTitle(question: PracticeQuestion, hint: boolean): string {
  const { kind, mode } = question.exercise
  if (kind === 'CHOOSE_CORRECT') {
    return question.entryType === 'IMPROVEMENT' ? '¿Cuál suena más natural?' : '¿Cuál es correcta?'
  }
  if (hint) return 'Elige lo que va en el hueco'
  return mode === 'WRITE' ? 'Escribe lo que falta' : 'Completa la frase'
}

export function optionLabel(option: string): string {
  return option === '' ? '(nada)' : option
}

export function successTitle(questionNumber: number): string {
  return SUCCESS_TITLES[questionNumber % SUCCESS_TITLES.length] ?? '¡Bien!'
}

export function elapsedSince(shownAt: number, now: number): number {
  return Math.min(MAX_ELAPSED_MS, Math.max(0, Math.round(now - shownAt)))
}
