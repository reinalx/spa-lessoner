import { createBrowserRouter, type RouteObject } from 'react-router'
import { ENTRY_DETAIL_PATH, EntriesPage, EntrySearchButton } from '@/features/entries'
import { LoginPage, LogoutMenuItem, RequireAuth } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  ActiveClassSessionPage,
  ClassSessionIndicator,
  ClassSessionPage,
  ClassSessionsPage,
  classSessionFieldSlot,
} from '@/features/class-sessions'
import { AppLayout } from './layout/AppLayout'
import { EntryAction } from './layout/EntryAction'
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
        element: (
          <AppLayout primaryAction={<EntryAction />} activeSession={<ClassSessionIndicator />} />
        ),
        children: [
          {
            path: '',
            handle: {
              title: 'Registros',
              headerAction: <EntrySearchButton />,
            } satisfies RouteHandle,
            element: (
              <EntriesPage
                renderClassField={classSessionFieldSlot}
                emptyAction={<EntryAction variant="inline" />}
              />
            ),
            children: [{ path: ENTRY_DETAIL_PATH.slice(1), element: null }],
          },
          { path: 'clases', ...section('Clases'), element: <ClassSessionsPage /> },
          {
            path: ACTIVE_CLASS_SESSION_PATH.slice(1),
            handle: { title: 'Clase en curso', ownHeader: true } satisfies RouteHandle,
            element: (
              <ActiveClassSessionPage
                accountMenu={(close) => <LogoutMenuItem onFailure={close} />}
              />
            ),
          },
          {
            path: 'clases/:id',
            handle: {
              title: 'Clase',
              ownHeader: true,
              sessionIndicator: 'desktop',
            } satisfies RouteHandle,
            element: (
              <ClassSessionPage accountMenu={(close) => <LogoutMenuItem onFailure={close} />} />
            ),
          },
          { path: 'metricas', ...section('Métricas'), element: <PlaceholderPage icon="metrics" /> },
          { path: 'etiquetas', ...section('Etiquetas'), element: <PlaceholderPage icon="tag" /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
