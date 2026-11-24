export const entriesQueryKeys = {
  all: ['entries'] as const,
  lists: ['entries', 'list'] as const,
  detail: (id: string) => ['entries', 'detail', id] as const,
}
