## Context

Ver proposal.md (Why). Lo que ya existe y condiciona el diseño (leído en `origin/main`, con la #95 de Ajustes ya
mergeada):

- `src/app/layout/navigation.ts` define `NAVIGATION` (*Registros · Clases · Métricas*) y `AppLayout` pinta la barra
  inferior y el menú lateral. Solo «Registros» tiene indicadores, con la prop `pendingIndicator: { badge, label, chip }`
  (`PendingTabBadge`, `PendingTabLabel` y `PendingNavChip` de `entries`).
- Rutas con `handle: RouteHandle` (`title`, `ownHeader`, `sessionIndicator`…); Métricas usa
  `ownHeader: 'desktop'` y recibe `emptyAction={<EntryAction variant="inline" label="Registrar un error" />}`.
- `src/shared/api/dependentQueries.ts`: las consultas que dependen de las entradas declaran
  `meta: { dependsOn: ['entries'] }` y las mutaciones de entradas llaman a `invalidateDependentQueries(queryClient,
  'entries')`. No hay nada equivalente para las clases: `useStartClassSession` solo escribe la clase en curso en caché y
  `useFinishClassSession` invalida `['class-sessions']`.
- `deviceTimeZone()` y `todayIn()` viven en `features/metrics/model/periods.ts`.
- UI base en `src/shared/ui` (`Button`, `Card`, `Chip`, `EmptyState`, `LoadFailure`, `Skeleton`, `Icon`, `motion`).
- Contrato del backend: `GET /api/practice/summary?timeZone` → `PracticeSummary` (change `148-resumen-repaso` de
  reinalx/mic-lessoner#148, design.md §2): `totalEntries`, `dueEntries`, `newEntries`, `recallEntries`,
  `masteredEntries`, `finishedClassesSinceLastPractice`, `reminder`, `nextReview: {date, entries} | null` e
  `inProgressTest: {id, answered, questions} | null`; `400 VALIDATION_ERROR` (campo `timeZone`) y `401`.

## Goals / Non-Goals

**Goals:**
- Pantalla «Tests» y punto de la navegación idénticos a las mesas aprobadas de la página h146, en 390 px y en
  escritorio.
- Una sola consulta del resumen, compartida por el punto y la pantalla, que se mantiene al día con entradas y clases.
- Dejar a la #149 (reinalx/spa-lessoner#97) el sitio para el repaso: la ruta `/tests/repaso` y la feature `practice`.

**Non-Goals:**
- La pantalla del repaso, el resultado y la lista de repasos anteriores.
- Calcular reglas de repaso en la SPA: plazos, «toca repasar» y siguiente repaso vienen del backend.

## Decisions

### 1. Feature `practice` y ruta `/tests`

`src/features/practice/` con `api/practiceApi.ts`, `hooks/usePracticeSummary.ts`, `model/` (estado de la pantalla y
textos), `components/`, `pages/PracticePage.tsx`, `paths.ts` (`PRACTICE_PATH = '/tests'`,
`PRACTICE_TEST_PATH = '/tests/repaso'`), `testing/practiceHandlers.ts` e `index.ts`. Se llama `practice`, como el
recurso del backend; «Tests» es solo el texto de la interfaz.

Ruta `tests` en `router.tsx` con `handle: { title: 'Tests', ownHeader: 'desktop', sessionIndicator: 'desktop' }`,
como Métricas: en el móvil usa la cabecera común (título y «Más opciones», `H146-Tests-movil`) y en escritorio pinta
su propio título dentro del ancho de 960 px (`H146-Tests-escritorio`). `PracticePage` recibe
`emptyAction={<EntryAction variant="inline" label="Registrar un error" />}`, como Métricas, para no importar
`entries` ni `class-sessions` desde la feature.

### 2. Consulta del resumen

`usePracticeSummary()`: `queryKey: ['practice', 'summary', timeZone]`, `queryFn` con `apiClient.GET('/practice/summary',
{ params: { query: { timeZone } } })`, `meta: { dependsOn: ['entries', 'class-sessions'] }`, `staleTime: 30_000`
(como el contador de pendientes) y `placeholderData: keepPreviousData`. La página la usa con `refetchOnMount:
'always'` para pedirla al entrar y al volver de un repaso; el punto de la navegación la comparte con su `staleTime`.

- Una sola clave para el punto y la pantalla: al entrar en Tests se ve lo mismo que anunciaba el punto, sin otra
  petición si está fresca.
- `deviceTimeZone()` y `todayIn()` pasan a `src/shared/format/deviceDate.ts`; Métricas los importa de ahí. Así
  `practice` no importa internos de `metrics`.

### 3. Refresco al cambiar entradas y clases

- Entradas: ya cubierto por `dependsOn: ['entries']` (registrar, editar, eliminar y restaurar invalidan).
- Clases: `Resource` pasa a `'entries' | 'class-sessions'`. `useStartClassSession` y `useFinishClassSession` llaman a
  `invalidateDependentQueries(queryClient, 'class-sessions')` sin esperarla (en terminar, en lugar del
  `invalidateQueries(classSessionsKey)` actual, que ya cubre). Así el punto desaparece al empezar una clase y vuelve al
  terminarla, que es cuando cambia `reminder`. Se documenta en `src/features/README.md`.
- Alternativa descartada: calcular en la SPA `reminder && !claseEnCurso` con `useActiveClassSession`. Duplicaría la
  regla del backend y obligaría a `practice` a depender de `class-sessions`.

### 4. Estado de la pantalla como función pura

`model/practiceView.ts`: `practiceView(query) → 'loading' | 'error' | 'inProgress' | 'empty' | 'upToDate' | 'due'`,
en este orden de prioridad: sin datos → `loading`; error sin datos → `error`; `inProgressTest` → `inProgress`;
`totalEntries` 0 → `empty`; `dueEntries` 0 → `upToDate`; si no, `due` (resaltada si `reminder`). El repaso a medias va
primero porque, mientras exista, no se puede empezar otro. Se prueba con tests unitarios.

`model/practiceTexts.ts`: «Llevas N clases sin repasar», «N nuevas», «N para recordar», «de N respondidas», «Te
quedan M.», «N dominadas» y el día del siguiente repaso con `Intl.DateTimeFormat('es', { timeZone })`: día de la semana y
número si cae en los próximos 7 días (contando desde `todayIn`), y además el mes si cae más tarde.

### 5. Componentes

- `ReviewCard`: las variantes `due` (neutra o resaltada) e `inProgress`, con `ReviewSplitBar` (dos tramos con
  `flex` proporcional a `newEntries` y `recallEntries`, sin el tramo vacío) y `TestProgressBar` (N tramos, `role=
  "progressbar"` con `aria-valuenow`/`aria-valuemax`). Botón como `Link` a `PRACTICE_TEST_PATH`, a todo el ancho de la
  tarjeta en el móvil (54 px) y de 220 × 48 px a la derecha de la cifra en escritorio.
- `UpToDateCard`, `PracticeEmpty` (sobre `EmptyState` con el `emptyAction`), `PracticeFailure` (tarjeta de error con
  «Reintentar» que llama a `refetch`) y `PracticeSkeleton` (tarjeta gris estática, `aria-busy`, «Cargando tus repasos»).
- `MasteredCard` (trofeo, sin enlace), `LevelLadder` (escalera fija de seis peldaños, `<ol>` con nombre accesible
  «Cuándo vuelve cada entrada según su nivel») y `PastTestsEmpty` («Repasos anteriores» con su estado vacío). En
  escritorio, dominadas y escalera comparten banda.
- Colores y medidas de las mesas: tarjeta resaltada `#FFF6CC` con borde `#EBD98A`, chip `#FFE066`, subtítulo `#6B5300`;
  chip neutro `#EDEFF3`; cifra en Bricolage 72 px (64 px en escritorio) con números tabulares. Si un color no existe en
  `tokens.css`, se añade como token y no a pelo en el componente.

### 6. Punto en la navegación

`NAVIGATION` gana `{ to: '/tests', label: 'Tests', icon: 'practice', alsoActiveOn: ['/tests/*'] }` entre «Clases» y
«Métricas», con el icono de portapapeles con check de las mesas en `Icon.tsx`. `AppLayout` cambia
`pendingIndicator` por `indicators: Partial<Record<string, NavIndicator>>` indexado por `to`, con el mismo
`{ badge, label, chip }`; el router pasa el de «/» (pendientes, como ahora) y el de «/tests»:

- `PracticeNavDot` (badge, `aria-hidden`, 8 px, con la animación de aparición): sobre el icono en el móvil y, en
  escritorio, al final de la fila (`margin-left: auto`), como en `H146-AvisoNav-movil` y `H146-Tests-escritorio`.
- `PracticeNavLabel`: texto oculto «, te toca repasar» para que la pestaña se anuncie «Tests, te toca repasar», igual
  que `PendingTabLabel`.

Los dos usan `usePracticeSummary()` y no pintan nada sin datos o con `reminder` `false`.

### 7. Contrato y mocks

El primer commit tras el change sincroniza el contrato con `npm run api:sync` desde la rama `feat/148-resumen-repaso` de
`mic-lessoner`. Si aún no está subida, se trabaja con `practiceHandlers` de MSW escritos sobre el contrato de
design.md §2 del change de #148 y se sincroniza antes de pasar la PR a revisión. `practiceHandlers` exporta un
`practiceSummary(overrides)` y handlers por estado (toca, normal, medias, al día, vacía, error), que también usan los
tests del layout para el punto.

## Risks / Trade-offs

- [«Empezar repaso» lleva a `/tests/repaso`, que construye la #149] → Hasta que esté, la ruta no existe. Apilar la
  `[FE]` de la #149 sobre esta y mergear las dos juntas, o no desplegar esta sin aquella.
- [El resumen se pide en todas las pantallas por el punto] → Una petición ligera con `staleTime` de 30 s, como el
  contador de pendientes.
- [Cambiar `pendingIndicator` por `indicators` toca el layout y sus tests] → Mismo comportamiento para «Registros»;
  los tests del contador de pendientes lo comprueban.
