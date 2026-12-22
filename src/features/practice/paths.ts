export const PRACTICE_PATH = '/tests'
export const PRACTICE_TEST_PATH = '/tests/repaso'

export function practiceTestPath(id: string): string {
  return `${PRACTICE_TEST_PATH}/${id}`
}

export function practiceTestResultPath(id: string): string {
  return `${practiceTestPath(id)}/resultado`
}
