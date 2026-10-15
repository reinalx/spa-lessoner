import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { useEntryEditor } from './useEntryEditor'

const running = {
  id: 'running',
  title: null,
  note: null,
  startedAt: new Date().toISOString(),
  endedAt: null,
}
const saved = entry({ explanation: 'Age goes with to be', pending: false })

function setup(editing = saved) {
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
      return useEntryEditor(editing, options)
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

  describe('with the class', () => {
    const inClass = entry({ ...saved, classSessionId: 'class-1' })

    it('tells where the entry was moved from', async () => {
      server.use(entriesHandlers.edited(inClass))
      const { result, options } = setup(inClass)

      act(() => {
        result.current.changeClass('class-2')
      })
      await act(() => result.current.submit())

      expect(options.onSaved).toHaveBeenCalledWith(
        expect.objectContaining({ classSessionId: 'class-2' }),
        { completed: false, movedFrom: 'class-1' },
      )
    })

    it('tells it was moved from no class', async () => {
      server.use(entriesHandlers.edited(saved))
      const { result, options } = setup()

      act(() => {
        result.current.changeClass('class-2')
      })
      await act(() => result.current.submit())

      expect(options.onSaved).toHaveBeenCalledWith(expect.anything(), {
        completed: false,
        movedFrom: null,
      })
    })

    it('does not tell anything when the class does not change', async () => {
      server.use(entriesHandlers.edited(inClass))
      const { result, options } = setup(inClass)

      act(() => {
        result.current.change('correctedText', 'I am thirty')
      })
      await act(() => result.current.submit())

      expect(options.onSaved).toHaveBeenCalledWith(expect.anything(), { completed: false })
    })

    it('goes back to the class of the entry and refreshes when a class has started', async () => {
      server.use(entriesHandlers.editClassInProgress(running))
      const { result, refreshed, options } = setup(inClass)
      await waitFor(() => {
        expect(refreshed.dependent).toBe(1)
      })

      act(() => {
        result.current.changeClass('class-2')
      })
      await act(() => result.current.submit())

      expect(result.current.notice).toBe('classInProgress')
      expect(result.current.draft.classSessionId).toBe('class-1')
      expect(options.onSaved).not.toHaveBeenCalled()
      await waitFor(() => {
        expect(refreshed.dependent).toBe(2)
      })
    })

    it('goes back to the class of the entry when the one chosen is gone', async () => {
      server.use(entriesHandlers.editClassNotFound())
      const { result } = setup(inClass)

      act(() => {
        result.current.changeClass('class-2')
      })
      await act(() => result.current.submit())

      expect(result.current.notice).toBe('classNotFound')
      expect(result.current.draft.classSessionId).toBe('class-1')
    })
  })
})
