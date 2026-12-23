import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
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
import { LoginPage, RequireAuth } from '@/features/auth'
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
import {
  BackToSettings,
  SETTINGS_PATH,
  SettingsPage,
  TAGS_SETTINGS_PATH,
} from '@/features/settings'
import {
  PastTestsPage,
  PRACTICE_MASTERED_PATH,
  PRACTICE_PAST_TESTS_PATH,
  PRACTICE_PATH,
  PRACTICE_STRUGGLING_PATH,
  PRACTICE_TEST_PATH,
  entryReviewSlot,
  PracticeEntriesPage,
  PracticeNavDot,
  PracticeNavLabel,
  PracticeNavRowDot,
  PracticePage,
  PracticeResultPage,
  PracticeTestPage,
  PreparePracticeTestPage,
} from '@/features/practice'
import { TagsPage } from '@/features/tags'
import { AccountMenuItems } from './layout/AccountMenuItems'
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
            indicators={{
              '/': {
                badge: <PendingTabBadge />,
                label: <PendingTabLabel />,
                chip: <PendingNavChip />,
              },
              [PRACTICE_PATH]: {
                badge: <PracticeNavDot />,
                label: <PracticeNavLabel />,
                chip: <PracticeNavRowDot />,
              },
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
                element: (
                  <EntryDetailRoute renderClass={entryClassSlot} renderReview={entryReviewSlot} />
                ),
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
              <ActiveClassSessionPage accountMenu={(close) => <AccountMenuItems close={close} />} />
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
              <ClassSessionPage accountMenu={(close) => <AccountMenuItems close={close} />} />
            ),
          },
          {
            path: PRACTICE_PATH.slice(1),
            handle: {
              title: 'Tests',
              ownHeader: 'desktop',
              sessionIndicator: 'desktop',
            } satisfies RouteHandle,
            element: (
              <PracticePage
                emptyAction={<EntryAction variant="prominent" label="Registrar un error" />}
              />
            ),
          },
          {
            path: PRACTICE_PAST_TESTS_PATH.slice(1),
            handle: {
              title: 'Repasos anteriores',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: <PastTestsPage />,
          },
          {
            path: PRACTICE_STRUGGLING_PATH.slice(1),
            handle: {
              title: 'Se te resisten',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: <PracticeEntriesPage key="STRUGGLING" filter="STRUGGLING" />,
          },
          {
            path: PRACTICE_MASTERED_PATH.slice(1),
            handle: {
              title: 'Dominadas',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: <PracticeEntriesPage key="MASTERED" filter="MASTERED" />,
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
            path: SETTINGS_PATH.slice(1),
            handle: {
              title: 'Ajustes',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: <SettingsPage />,
          },
          {
            path: TAGS_SETTINGS_PATH.slice(1),
            handle: {
              title: 'Etiquetas',
              ownHeader: true,
              mobileChrome: 'hidden',
            } satisfies RouteHandle,
            element: <TagsPage back={<BackToSettings />} />,
          },
        ],
      },
      { path: PRACTICE_TEST_PATH.slice(1), element: <PreparePracticeTestPage /> },
      { path: `${PRACTICE_TEST_PATH.slice(1)}/:testId`, element: <PracticeTestPage /> },
      {
        path: `${PRACTICE_TEST_PATH.slice(1)}/:testId/resultado`,
        element: <PracticeResultPage />,
      },
      { path: 'etiquetas', element: <Navigate to={TAGS_SETTINGS_PATH} replace /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
