import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { entriesHandlers } from '@/features/entries'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { createQueryClient } from './queryClient'
import { routes } from './router'

describe('entry saved while the session ends', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('takes the user to the access screen and gives the entry back after logging in', async () => {
    const user = userEvent.setup()
    server.use(authHandlers.signedIn(), entriesHandlers.sessionExpired())
    renderRoutes(routes, '/clases', { queryClient: createQueryClient() })
    await user.click(await screen.findByRole('button', { name: 'Nueva entrada' }))
    await user.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
    await user.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old{Enter}')

    expect(
      await screen.findByText('Tu sesión ha caducado. Vuelve a entrar para seguir.'),
    ).toBeInTheDocument()

    server.use(authHandlers.logInAccepted(), authHandlers.signedIn())
    await user.type(screen.getByLabelText('Usuario'), 'lessoner')
    await user.type(screen.getByLabelText('Contraseña'), 'cuaderno-2026{Enter}')
    await screen.findByRole('navigation', { name: 'Principal' })
    await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
    expect(screen.getByLabelText('Cómo se dice')).toHaveValue('I am 30 years old')
  })
})
