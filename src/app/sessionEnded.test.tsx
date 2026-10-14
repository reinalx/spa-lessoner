import { useMutation, useQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { authHandlers, LoginPage, RequireAuth } from '@/features/auth'
import { ApiError } from '@/shared/api/ApiError'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { createQueryClient } from './queryClient'

async function failOnProblem(response: Response) {
  if (!response.ok) throw await ApiError.fromResponse(response)
}

function Classes() {
  const classes = useQuery({
    queryKey: ['classes'],
    queryFn: async () => failOnProblem(await fetch(`${window.location.origin}/api/classes`)),
  })
  const save = useMutation({
    mutationFn: async () =>
      failOnProblem(await fetch(`${window.location.origin}/api/classes`, { method: 'POST' })),
  })
  return (
    <>
      <h1>Clases</h1>
      <p>{classes.isPending ? 'Cargando clases' : 'Clases cargadas'}</p>
      <button
        type="button"
        onClick={() => {
          save.mutate()
        }}
      >
        Guardar
      </button>
    </>
  )
}

const routes = [
  { path: 'acceso', element: <LoginPage /> },
  { element: <RequireAuth />, children: [{ path: 'clases', element: <Classes /> }] },
]

function problem(code: string) {
  return HttpResponse.json(
    { type: 'about:blank', title: 'Unauthorized', status: 401, code },
    { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

const EXPIRED_NOTICE = 'Tu sesión ha caducado. Vuelve a entrar para seguir.'

describe('session ended while the app is open', () => {
  it.each(['SESSION_EXPIRED', 'UNAUTHENTICATED'])(
    'takes a query that answers 401 %s to the access screen with the expired notice',
    async (code) => {
      server.use(
        authHandlers.signedIn(),
        http.get('/api/classes', () => problem(code)),
      )

      const { router } = renderRoutes(routes, '/clases', { queryClient: createQueryClient() })

      expect(await screen.findByText(EXPIRED_NOTICE)).toBeInTheDocument()
      expect(router.state.location.pathname).toBe('/acceso')
    },
  )

  it('does the same when a mutation answers 401', async () => {
    server.use(
      authHandlers.signedIn(),
      http.get('/api/classes', () => HttpResponse.json([])),
      http.post('/api/classes', () => problem('SESSION_EXPIRED')),
    )
    renderRoutes(routes, '/clases', { queryClient: createQueryClient() })
    await screen.findByText('Clases cargadas')

    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText(EXPIRED_NOTICE)).toBeInTheDocument()
  })

  it('does not end anything when the login answers 401 INVALID_CREDENTIALS', async () => {
    server.use(authHandlers.signedOut(), authHandlers.logInRejected())
    const queryClient = createQueryClient()
    const { router } = renderRoutes(routes, '/acceso', { queryClient })
    await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })
    queryClient.setQueryData(['classes'], ['kept'])

    await userEvent.type(screen.getByLabelText('Usuario'), 'lessoner')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala{Enter}')

    expect(await screen.findByText('Usuario o contraseña incorrectos.')).toBeInTheDocument()
    expect(screen.queryByText(EXPIRED_NOTICE)).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
    expect(queryClient.getQueryData(['classes'])).toEqual(['kept'])
  })
})
