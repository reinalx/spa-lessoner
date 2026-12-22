import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers, entry, entryDetail } from '@/features/entries'
import { practiceHandlers, practiceResult, practiceResultHandlers } from '@/features/practice'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const result = practiceResult({ right: 0, hinted: 0, failed: 2 })
const RESULT_PATH = `/tests/repaso/${result.id}/resultado`
const first = entry({ id: 'entry-1' })
const second = entry({ id: 'entry-2' })

async function findClose() {
  // The frame of the skeleton is replaced when the entry arrives.
  await screen.findAllByText('Lo que dije')
  const detail = screen.getByLabelText('Detalle de la entrada')
  return within(detail).findByRole('button', { name: /^Cerrar/ })
}

async function openEntryFromResult() {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.list([first, second]),
    entriesHandlers.detail((id) => entryDetail({ id })),
    practiceHandlers.noReminder(),
    practiceResultHandlers.result(result),
  )
  const view = renderRoutes(routes, RESULT_PATH)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Falladas/ }))
  const [link] = screen.getAllByRole('link')
  if (!link) throw new Error('No entry to open')
  await user.click(link)
  await findClose()
  return { ...view, user }
}

async function expectBackOnTheResult(path: () => string) {
  expect(await screen.findByRole('button', { name: /Falladas/ })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  expect(path()).toBe(RESULT_PATH)
}

describe('an entry opened from the result of a review', () => {
  it.each(['mobile', 'desktop'] as const)(
    'goes back to the result when closed on %s',
    async (viewport) => {
      setViewport(viewport)
      const { user, router } = await openEntryFromResult()

      await user.click(await findClose())

      await expectBackOnTheResult(() => router.state.location.pathname)
    },
  )

  it('goes back to the result when the sheet is swiped down', async () => {
    setViewport('mobile')
    const { router } = await openEntryFromResult()
    const handle = document.querySelector<HTMLElement>('[data-swipe-area]')
    const sheet = handle?.closest('dialog')
    if (!handle || !sheet) throw new Error('No sheet to swipe')
    sheet.setPointerCapture = () => undefined

    fireEvent.pointerDown(handle, { clientY: 0 })
    fireEvent.pointerMove(handle, { clientY: 400 })
    fireEvent.pointerUp(handle, { clientY: 400 })

    await expectBackOnTheResult(() => router.state.location.pathname)
  })

  it('goes back to the result with Esc after moving to the next entry', async () => {
    setViewport('desktop')
    const { user, router } = await openEntryFromResult()
    const next = await screen.findByRole('button', { name: 'Entrada siguiente (→)' })
    await waitFor(() => {
      expect(next).toBeEnabled()
    })

    await user.click(next)
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/entradas/entry-2')
    })
    await user.keyboard('{Escape}')

    await expectBackOnTheResult(() => router.state.location.pathname)
  })

  it('still closes to Registros when it was opened from there', async () => {
    server.use(
      authHandlers.signedIn(),
      classSessionHandlers.none(),
      classSessionHandlers.listEmpty(),
      tagsHandlers.list(),
      entriesHandlers.pendingCount(0),
      entriesHandlers.list([first]),
      entriesHandlers.detail((id) => entryDetail({ id })),
      practiceHandlers.noReminder(),
    )
    const { router, queryClient } = renderRoutes(routes, '/entradas/entry-1')
    const user = userEvent.setup()
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })

    await user.click(await findClose())

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
    expect(within(document.body).queryByRole('button', { name: /Falladas/ })).toBeNull()
  })
})
