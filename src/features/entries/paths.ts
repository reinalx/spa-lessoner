export const ENTRY_DETAIL_PATH = '/entradas/:id'

export function entryDetailPath(id: string): string {
  return `/entradas/${id}`
}

export const PENDING_ENTRIES_PATH = '/pendientes'
