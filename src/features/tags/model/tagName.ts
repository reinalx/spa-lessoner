export const TAG_NAME_MAX_LENGTH = 30

export function normalizeTagName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

export function foldTagName(name: string): string {
  return normalizeTagName(name).toLocaleLowerCase('es').normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export function sameTagName(first: string, second: string): boolean {
  return foldTagName(first) === foldTagName(second)
}

export function matchesTagSearch(name: string, query: string): boolean {
  return foldTagName(name).includes(foldTagName(query))
}
