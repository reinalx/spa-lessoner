export const ENTRY_DETAIL_PATH = '/entradas/:id'

export function entryDetailPath(id: string): string {
  return `/entradas/${id}`
}
