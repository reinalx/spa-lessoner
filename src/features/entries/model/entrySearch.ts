export const SEARCH_DEBOUNCE_MS = 300
export const SEARCH_MAX_LENGTH = 100
const SEARCH_MIN_LENGTH = 2

export function searchQuery(text: string): string | undefined {
  const query = text.trim().replace(/\s+/g, ' ')
  return query.length >= SEARCH_MIN_LENGTH ? query : undefined
}
