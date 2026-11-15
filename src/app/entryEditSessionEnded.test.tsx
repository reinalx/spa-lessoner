import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '@/features/class-sessions'
import { entriesHandlers, entry } from '@/features/entries'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { createQueryClient } from './queryClient'
import { routes } from './router'

describe('entry edited while the session ends', () => {
  it('takes the user to the access screen', async () => {
    const user = userEvent.setup()
    const session = classSession({ title: 'Clase con Sarah' })
    server.use(
      authHandlers.signedIn(),
      classSessionHandlers.active(session),
      classSessionHandlers.entries(session.id, classSessionEntries([entry()])),
      entriesHandlers.editSessionExpired(),
    )
    renderRoutes(routes, ACTIVE_CLASS_SESSION_PATH, { queryClient: createQueryClient() })
    await user.click(await screen.findByRole('button', { name: 'Editar entrada' }))
    const dialog = screen.getByRole('dialog', { name: 'Editar entrada' })
    await user.type(within(dialog).getByLabelText('Lo que dije'), ' again')

    await user.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await screen.findByText('Tu sesión ha caducado. Vuelve a entrar para seguir.'),
    ).toBeInTheDocument()
  })
})
