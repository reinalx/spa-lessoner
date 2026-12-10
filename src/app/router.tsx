import { createBrowserRouter, type RouteObject } from 'react-router'
import {
  ENTRY_DETAIL_PATH,
  EntriesHeader,
  EntriesPage,
  EntryDetailRoute,
  EntryFiltersButton,
  EntrySearchButton,
  PENDING_ENTRIES_PATH,
  PendingBanner,
  PendingEntriesPage,
  PendingNavChip,
  PendingTabBadge,
  PendingTabLabel,
} from '@/features/entries'
import { LoginPage, LogoutMenuItem, RequireAuth } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  ActiveClassSessionPage,
  ClassSessionIndicator,
  ClassSessionPage,
  ClassSessionsPage,
  ClassSessionsRefresh,
  PendingEntryStamp,
  StartClassButton,
  classSessionFieldSlot,
  classSessionFilterSlot,
  entryClassSlot,
} from '@/features/class-sessions'
import { MetricsPage } from '@/features/metrics'
import { NewTagButton, TagsPage } from '@/features/tags'
import { AppLayout } from './layout/AppLayout'
import { EntryAction } from './layout/EntryAction'
import type { RouteHandle } from './layout/routeHandle'

export const routes: RouteObject[] = [
  { path: 'acceso', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: (
          <AppLayout
            primaryAction={
              <>
                <EntryAction />
                <StartClassButton on="desktop" />
              </>
            }
            activeSession={<ClassSessionIndicator />}
            pendingIndicator={{
              badge: <PendingTabBadge />,
              label: <PendingTabLabel />,
              chip: <PendingNavChip />,
            }}
          />
        ),
        children: [
          {
            path: '',
            handle: {
              title: 'Registros',
              headerAction: (
                <>
                  <EntrySearchButton />
                  <EntryFiltersButton classFilter={classSessionFilterSlot} />
                </>
              ),
              renderHeader: (header) => (
                <EntriesHeader
                  fallback={header}
                  filtersAction={<EntryFiltersButton classFilter={classSessionFilterSlot} />}
                />
              ),
            } satisfies RouteHandle,
            element: (
              <EntriesPage
                renderClassField={classSessionFieldSlot}
                classFilter={classSessionFilterSlot}
                emptyAction={<EntryAction variant="inline" />}
                banner={<PendingBanner />}
              />
            ),
            children: [
              {
                path: ENTRY_DETAIL_PATH.slice(1),
                element: <EntryDetailRoute renderClass={entryClassSlot} />,
              },
            ],
          },
          {
            path: PENDING_ENTRIES_PATH.slice(1),
            handle: {
              title: 'Pendientes',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: (
              <PendingEntriesPage renderStamp={(entry) => <PendingEntryStamp entry={entry} />} />
            ),
          },
          {
            path: 'clases',
            handle: {
              title: 'Clases',
              headerAction: <ClassSessionsRefresh />,
            } satisfies RouteHandle,
            element: <ClassSessionsPage />,
          },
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
          {
            path: 'metricas',
            handle: {
              title: 'Métricas',
              ownHeader: 'desktop',
              sessionIndicator: 'desktop',
            } satisfies RouteHandle,
            element: (
              <MetricsPage
                emptyAction={<EntryAction variant="inline" label="Registrar un error" />}
              />
            ),
          },
          {
            path: 'etiquetas',
            handle: {
              title: 'Etiquetas',
              headerAction: <NewTagButton />,
              floatingEntryAction: 'hidden',
            } satisfies RouteHandle,
            element: <TagsPage />,
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
