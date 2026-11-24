import type { InfiniteData } from '@tanstack/react-query'
import type { EntryPage } from '../api/entriesApi'

export function withoutEntry(data: InfiniteData<EntryPage>, id: string): InfiniteData<EntryPage> {
  if (!data.pages.some((page) => page.items.some((entry) => entry.id === id))) return data
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter((entry) => entry.id !== id),
      totalElements: Math.max(0, page.totalElements - 1),
    })),
  }
}
