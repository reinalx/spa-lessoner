import type { EntryHighlight, EntryPage } from '../api/entriesApi'

export function highlightsByEntry(
  pages: readonly EntryPage[],
): ReadonlyMap<string, EntryHighlight> {
  const byEntry = new Map<string, EntryHighlight>()
  for (const highlight of pages.flatMap((page) => page.highlights ?? [])) {
    if (!byEntry.has(highlight.entryId)) byEntry.set(highlight.entryId, highlight)
  }
  return byEntry
}

export function tagHighlights(highlight: EntryHighlight | undefined) {
  return new Map(highlight?.tags.map(({ tagId, ranges }) => [tagId, ranges]))
}
