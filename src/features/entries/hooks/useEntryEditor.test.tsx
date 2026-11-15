import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useEntryEditor } from './useEntryEditor'

const saved = entry({ explanation: 'Age goes with to be', pending: false })

function setup() {
  const queryClient = createTestQueryClient()
  const refreshed = { dependent: 0, independent: 0 }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const options = { onSaved: vi.fn(), onGone: vi.fn() }
  const { result } = renderHook(
    () => {
      useQuery({
        queryKey: ['class-session', 'entries'],
        queryFn: () => ++refreshed.dependent,
        meta: { dependsOn: ['entries'] },
      })
      useQuery({ queryKey: ['tags'], queryFn: () => ++refreshed.independent })
      return useEntryEditor(saved, options)
    },
    { wrapper },
  )
  return { result, refreshed, options }
}

describe('useEntryEditor', () => {
  it('refreshes the queries that depend on the entries after saving, and only them', async () => {
    server.use(entriesHandlers.edited(saved))
    const { result, refreshed, options } = setup()
    await waitFor(() => {
      expect(refreshed).toEqual({ dependent: 1, independent: 1 })
    })

    act(() => {
      result.current.change('correctedText', 'I am thirty')
    })
    await act(() => result.current.submit())

    expect(options.onSaved).toHaveBeenCalledWith(
      expect.objectContaining({ correctedText: 'I am thirty' }),
      { completed: false },
    )
    await waitFor(() => {
      expect(refreshed).toEqual({ dependent: 2, independent: 1 })
    })
  })

  it('refreshes them when the entry no longer exists', async () => {
    server.use(entriesHandlers.editNotFound())
    const { result, refreshed, options } = setup()
    await waitFor(() => {
      expect(refreshed.dependent).toBe(1)
    })

    act(() => {
      result.current.change('correctedText', 'I am thirty')
    })
    await act(() => result.current.submit())

    expect(options.onGone).toHaveBeenCalled()
    await waitFor(() => {
      expect(refreshed).toEqual({ dependent: 2, independent: 1 })
    })
  })
})
