import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSession, classSessionEntries, classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers, entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const session = classSession({ title: 'Clase con Sarah' })

describe('the counters of the class in progress while entries are saved', () => {
  it('goes up with every entry saved from the sheet', async () => {
    const saved: ReturnType<typeof entry>[] = []
    server.use(
      authHandlers.signedIn(),
      tagsHandlers.list(),
      classSessionHandlers.active(session),
      classSessionHandlers.entries(session.id, () => classSessionEntries([...saved])),
      entriesHandlers.registered(({ body }) => {
        saved.unshift(entry({ originalText: body.originalText, classSessionId: session.id }))
      }, session.id),
    )
    const user = userEvent.setup()
    renderRoutes(routes, '/')
    await screen.findByText('0 errores · 0 mejoras')
    await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    for (const [count, label] of [
      [1, '1 error · 0 mejoras'],
      [2, '2 errores · 0 mejoras'],
      [3, '3 errores · 0 mejoras'],
    ] as const) {
      await user.type(screen.getByLabelText('Lo que dije'), `said ${count.toString()}`)
      await user.type(screen.getByLabelText('Cómo se dice'), `right ${count.toString()}{Enter}`)
      expect(await screen.findByText(label)).toBeInTheDocument()
    }
  })
})
