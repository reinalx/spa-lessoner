import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { invalidateDependentQueries } from './dependentQueries'

describe('invalidateDependentQueries', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient()
  })

  const seed = (
    queryKey: readonly unknown[],
    dependsOn?: readonly ('entries' | 'class-sessions')[],
  ) => queryClient.query({ queryKey, queryFn: () => 'data', meta: { dependsOn } })

  const isInvalidated = (queryKey: readonly unknown[]) =>
    queryClient.getQueryState(queryKey)?.isInvalidated

  it('invalidates the queries under the entries key', async () => {
    await seed(['entries'])
    await seed(['entries', 'list', { tipo: 'error' }])

    invalidateDependentQueries(queryClient, 'entries')

    expect(isInvalidated(['entries'])).toBe(true)
    expect(isInvalidated(['entries', 'list', { tipo: 'error' }])).toBe(true)
  })

  it('invalidates the queries of other features that declare the dependency', async () => {
    await seed(['class-sessions', 'active'], ['entries'])
    await seed(['metrics', 'summary'], ['entries'])

    invalidateDependentQueries(queryClient, 'entries')

    expect(isInvalidated(['class-sessions', 'active'])).toBe(true)
    expect(isInvalidated(['metrics', 'summary'])).toBe(true)
  })

  it('leaves alone the queries that do not depend on entries', async () => {
    await seed(['tags'])
    await seed(['session'])

    invalidateDependentQueries(queryClient, 'entries')

    expect(isInvalidated(['tags'])).toBe(false)
    expect(isInvalidated(['session'])).toBe(false)
  })

  it('invalidates the queries under the class-sessions key and those that depend on them', async () => {
    await seed(['class-sessions', 'list'])
    await seed(['practice', 'summary'], ['class-sessions'])
    await seed(['entries'])

    invalidateDependentQueries(queryClient, 'class-sessions')

    expect(isInvalidated(['class-sessions', 'list'])).toBe(true)
    expect(isInvalidated(['practice', 'summary'])).toBe(true)
    expect(isInvalidated(['entries'])).toBe(false)
  })
})
