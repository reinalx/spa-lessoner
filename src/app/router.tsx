import { createBrowserRouter, type RouteObject } from 'react-router'
import { LoginPage, RequireAuth } from '@/features/auth'
import { AppLayout } from './layout/AppLayout'
import type { RouteHandle } from './layout/routeHandle'
import { PlaceholderPage } from './PlaceholderPage'

function section(title: string): { handle: RouteHandle } {
  return { handle: { title } }
}

export const routes: RouteObject[] = [
  { path: 'acceso', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, ...section('Registros'), element: <PlaceholderPage icon="entries" /> },
          { path: 'clases', ...section('Clases'), element: <PlaceholderPage icon="classes" /> },
          { path: 'metricas', ...section('Métricas'), element: <PlaceholderPage icon="metrics" /> },
          { path: 'etiquetas', ...section('Etiquetas'), element: <PlaceholderPage icon="tag" /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
