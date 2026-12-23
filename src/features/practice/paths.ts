export const PRACTICE_PATH = '/tests'
export const PRACTICE_TEST_PATH = '/tests/repaso'

export function practiceTestPath(id: string): string {
  return `${PRACTICE_TEST_PATH}/${id}`
}

export function practiceTestResultPath(id: string): string {
  return `${practiceTestPath(id)}/resultado`
}
export const PRACTICE_PAST_TESTS_PATH = '/tests/anteriores'
export const PRACTICE_STRUGGLING_PATH = '/tests/se-resisten'
export const PRACTICE_MASTERED_PATH = '/tests/dominadas'
