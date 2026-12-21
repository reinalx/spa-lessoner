import type { Query, QueryClient } from '@tanstack/react-query'

export type Resource = 'entries' | 'class-sessions'

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { dependsOn?: readonly Resource[] }
  }
}

export function dependsOn(query: Query, resource: Resource): boolean {
  return query.queryKey[0] === resource || (query.meta?.dependsOn?.includes(resource) ?? false)
}

export function invalidateDependentQueries(queryClient: QueryClient, resource: Resource): void {
  void queryClient.invalidateQueries({ predicate: (query) => dependsOn(query, resource) })
}
