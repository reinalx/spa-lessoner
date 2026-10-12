import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { PlaceholderPage } from './PlaceholderPage'

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <PlaceholderPage title="Registros" icon="entries" /> },
      { path: 'clases', element: <PlaceholderPage title="Clases" icon="classes" /> },
      { path: 'metricas', element: <PlaceholderPage title="Métricas" icon="metrics" /> },
      { path: 'etiquetas', element: <PlaceholderPage title="Etiquetas" icon="tag" /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
