import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { newTag, tagsHandlers } from '../testing/tagsHandlers'
import { useCreateTag } from './useCreateTag'
import { useDeleteTag } from './useDeleteTag'
import { useRenameTag } from './useRenameTag'
import { useTags } from './useTags'

const articles = newTag('Artículos', 9)

function setup<T>(useMutationUnderTest: () => T, client: QueryClient = createTestQueryClient()) {
  const requests = { tags: 0, entries: 0 }
  server.use(tagsHandlers.list([articles], () => (requests.tags += 1)))
  const { result } = renderHook(
    () => {
      useQuery({
        queryKey: ['entries'],
        queryFn: () => (requests.entries += 1),
      })
      return { tags: useTags(), mutation: useMutationUnderTest() }
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  )
  return { result, requests }
}

const loaded = (requests: { tags: number; entries: number }) =>
  waitFor(() => {
    expect(requests).toEqual({ tags: 1, entries: 1 })
  })

describe('tag mutations', () => {
  it('refreshes tags and entries after renaming', async () => {
    server.use(tagsHandlers.rename([articles]))
    const { result, requests } = setup(useRenameTag)
    await loaded(requests)

    await result.current.mutation.mutateAsync({ id: articles.id, name: 'Articles' })

    await waitFor(() => {
      expect(requests.entries).toBe(2)
    })
    expect(requests.tags).toBeGreaterThan(1)
  })

  it('refreshes tags and entries after deleting', async () => {
    server.use(tagsHandlers.remove())
    const { result, requests } = setup(useDeleteTag)
    await loaded(requests)

    await result.current.mutation.mutateAsync(articles.id)

    await waitFor(() => {
      expect(requests.entries).toBe(2)
    })
    expect(requests.tags).toBeGreaterThan(1)
  })

  it('appends a tag created from the picker without asking for the list again', async () => {
    server.use(tagsHandlers.create())
    const { result, requests } = setup(() => useCreateTag('picker'))
    await loaded(requests)

    await result.current.mutation.mutateAsync('Modismos')

    await waitFor(() => {
      expect(result.current.tags.data?.map(({ name }) => name)).toEqual(['Artículos', 'Modismos'])
    })
    expect(requests).toEqual({ tags: 1, entries: 1 })
  })
})
