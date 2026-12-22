import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, MemoryRouter, type InitialEntry, type RouteObject } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ToastProvider } from '@/shared/ui'

interface RenderOptions {
  queryClient?: QueryClient
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

export function renderWithProviders(ui: ReactNode, options: RenderOptions = {}) {
  return renderWithClient(<MemoryRouter>{ui}</MemoryRouter>, options)
}

function renderWithClient(
  ui: ReactNode,
  { queryClient = createTestQueryClient() }: RenderOptions = {},
) {
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  )
  return { queryClient }
}

export function renderRoutes(
  routes: RouteObject[],
  path: InitialEntry,
  options: RenderOptions = {},
) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  // As a transition, a navigation can render after the toast raised with it, and tests turn flaky.
  const { queryClient } = renderWithClient(
    <RouterProvider router={router} useTransitions={false} />,
    options,
  )
  return { router, queryClient }
}
