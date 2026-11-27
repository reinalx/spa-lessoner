## Context

- `main` tiene `4-acceso-sesion`: `AppLayout` (hueco `activeSession`, `handle.title`), la ruta `clases` con
  `PlaceholderPage`, `Badge` (tonos `error`, `improvement`, `pending` y `success`), `Card`, `EmptyState`, `Skeleton`,
  `Button`, `Icon` (sin chevron), `apiClient` con `ApiError` y MSW con `onUnhandledRequest: 'error'`. TanStack Query 5
  y React Router 7.
- Changes aprobados y sin mergear sobre los que construye, sin cambiar sus contratos:
  - `5-iniciar-sesion-clase` ([spa#5](https://github.com/reinalx/spa-lessoner/issues/5#issuecomment-6164723384)):
    claves `['class-sessions', …]`, `displayTitle`/`defaultTitle` («Clase del jue 8 oct»), `ClassSessionIndicator`
    con la banda «Empezar clase»/«Clase en curso» en el layout, y `EditClassSessionSheet` + `useUpdateClassSession`,
    que invalida `['class-sessions']` «para el listado y el detalle de #8».
  - `6-entradas-clase-activa` ([spa#6](https://github.com/reinalx/spa-lessoner/issues/6#issuecomment-6168456658)):
    `useMediaQuery('(min-width: 900px)')`, `setViewport` en los tests, `countLabel` («1 error», «N errores», «1
    mejora», «N mejoras»), la navegación con «Clases» marcada en sus subrutas y el «Volver» que hace `navigate(-1)` o
    va a `/clases`.
  - `11-anadir-y-refrescar` ([spa#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032)):
    toda consulta que dependa de entradas declara `meta: { dependsOn: ['entries'] }`.
  - `7-finalizar-sesion-clase` ([spa#7](https://github.com/reinalx/spa-lessoner/issues/7#issuecomment-6169094985)):
    `classSessionPath(id)`, `ClassSessionPage` en `/clases/:id` (resumen + entradas, sin aviso; el aviso lo da quien
    finaliza), `ClassHeader` con «Volver» y el menú «Editar título y nota», y `formatDuration` («1 h 05 min», «1 h»,
    «45 min»). Al finalizar invalida `['class-sessions']`, «que también pide … con #8, el listado».
- Contrato de la `[BE]` reinalx/mic-lessoner#24 (change `24-listado-clases`), que se usa tal cual:

| Operación | Uso aquí | Respuestas que trata la SPA |
|---|---|---|
| `GET /api/class-sessions` (`listClassSessions`), query `timeZone` (IANA, obligatorio), `page` (desde 0), `size` (1–50, 20 por defecto) | Listado | `200` `ClassSessionPage` · resto, error |

  `ClassSessionPage = { items: ClassSessionOverview[], months: ClassSessionMonth[], page, size, totalElements,
  totalPages }`; `ClassSessionOverview = { session: ClassSession, durationMinutes, entryCount, errorCount,
  improvementCount, pendingCount }` (los mismos valores que `ClassSessionSummary` de #21, sin `topTags`);
  `ClassSessionMonth = { month: 'AAAA-MM', classCount }`, con el total de clases finalizadas de cada mes de la página
  en la zona pedida. Solo trae clases finalizadas, de la más reciente a la más antigua.

## Goals / Non-Goals

**Goals:**
- Una pestaña «Clases» que reutilice el detalle de #7 y la edición de #5 sin tocarlos.
- Que la cabecera de cada mes diga siempre el total del mes, con páginas a medio cargar.
- Que el listado se refresque con el mecanismo que ya existe (`['class-sessions']` y `dependsOn`), sin otro.

**Non-Goals:**
- Calcular contadores o pendientes en la SPA: los da el servidor.
- Restaurar la posición de desplazamiento al volver del detalle.

## Decisions

### 1. Estructura

```
src/features/class-sessions/
├── api/classSessionsApi.ts            # + listClassSessions({ page, size, timeZone })
├── model/classSessionList.ts          # clave, PAGE_SIZE, flattenPages (sin duplicados), groupByMonth
├── model/classBadges.ts               # distintivos de una clase
├── model/time.ts                      # + deviceTimeZone, monthKey, formatMonth («Octubre 2026»), formatClassStart
├── hooks/useClassSessionList.ts
├── components/ClassSessionCard.tsx
├── components/ClassSessionsTable.tsx
├── components/ClassSessionBadges.tsx
├── components/ClassSessionList.tsx    # grupos, tarjetas o tabla, centinela y estado de «cargar más»
├── pages/ClassSessionsPage.tsx        # /clases
├── testing/classSessionHandlers.ts    # + list…
└── index.ts                           # + ClassSessionsPage, listClassSessions, groupByMonth, formatMonth

src/shared/ui/
├── Icon.tsx                           # + chevronRight
└── useOnVisible.ts                    # IntersectionObserver sobre un elemento
```

`src/app/router.tsx`: la ruta `clases` pasa de `PlaceholderPage` a `ClassSessionsPage`, con el mismo
`section('Clases')`. Como no tiene `ownHeader`, el layout pinta su barra y la banda de #5 encima, como en
`H22-Clases-movil`.

### 2. Datos

- `useClassSessionList()` con `useInfiniteQuery`:
  - clave `['class-sessions', 'list', { timeZone, size }]`, que cuelga de `['class-sessions']`: la invalidan finalizar
    (#7) y editar título y nota (#5) sin tocar su código;
  - `meta: { dependsOn: ['entries'] }` (#11): guardar, editar o completar una entrada la vuelve a pedir;
  - `initialPageParam: 0` y `getNextPageParam: (last) => last.page + 1 < last.totalPages ? last.page + 1 : undefined`;
  - `staleTime` 30 s, como el resto de la feature.
- `PAGE_SIZE = 20`: tres o cuatro pantallas de tarjetas en móvil.
- `deviceTimeZone()` = `Intl.DateTimeFormat().resolvedOptions().timeZone`. Es la misma zona con la que la SPA formatea
  las horas, así que el mes que agrupa el servidor y el de la tarjeta coinciden.
- `flattenPages(pages)` junta los `items` descartando los `id` ya vistos (si se finaliza una clase en otro dispositivo
  mientras se desplaza, una clase podría repetirse entre dos páginas) y junta los `months` (el último dato de cada
  mes gana).
- `groupByMonth(items, months, timeZone)`: grupos `{ month, label, classCount, items }` en el orden de llegada, con
  `monthKey(startedAt, timeZone)` (`AAAA-MM` con `formatToParts`) y `classCount` del servidor.
- Alternativa descartada: contar las clases cargadas de cada mes. La cabecera cambiaría de «3 clases» a «4 clases» al
  cargar la página siguiente.

### 3. Pantalla del listado

- `ClassSessionsPage`, estados por orden:
  1. sin datos y pidiendo → tres tarjetas de esqueleto, `aria-busy` y «Cargando tus clases…» solo para lectores;
  2. error sin datos → `EmptyState` con icono `alert`, «No se han podido cargar tus clases.» y «Reintentar»
     (`refetch`);
  3. `totalElements === 0` → `EmptyState` con icono `classes`, «Aún no tienes clases» y «Cuando finalices una clase,
     aparecerá aquí.» (texto provisional: el diseño solo fija el título). La banda «Empezar clase» la pone el layout;
  4. datos → `ClassSessionList`.
- `ClassSessionList`: por cada grupo, una cabecera (`h2` en móvil, fila de mes en la tabla) con
  `formatMonth(month)` («Octubre 2026», con `Intl` `es-ES` y mayúscula inicial) y «· N clases»/«· 1 clase».
  `useMediaQuery('(min-width: 900px)')` elige tarjetas o tabla, como en #6.
- Cargar más: un centinela al final con `useOnVisible(ref, onVisible, { rootMargin: '200px' })` llama a
  `fetchNextPage` si `hasNextPage` y no está pidiendo. Mientras pide, dos tarjetas (o filas) de esqueleto. Si falla:
  «No se han podido cargar más clases.» y «Reintentar» (`fetchNextPage`), texto provisional; lo cargado se queda.
  Alternativa descartada: un botón «Cargar más»; el diseño pide cargar al desplazarse.
- El «Volver» de la pantalla de #7 hace `navigate(-1)` desde el listado, así que se vuelve a `/clases` con las páginas
  en caché, sin esqueleto.

### 4. Tarjeta, distintivos y tabla

- `ClassSessionCard`: `Card` dentro de un `Link` a `classSessionPath(session.id)`, con el título
  (`displayTitle(session)`, que puede ocupar dos líneas), `formatClassStart(session.startedAt)` + « · » +
  `formatDuration(durationMinutes)` («jue 8 oct · 18:00 · 1 h 05 min»), `ClassSessionBadges` en una fila que se
  parte (`flex-wrap`) y `chevronRight` (`aria-hidden`). El nombre accesible del enlace es el título.
- `classBadges(overview)` devuelve la lista de distintivos, en este orden:
  - `errorCount > 0` → «N errores» (`countLabel`, tono `error`);
  - `improvementCount > 0` → «N mejoras» (`countLabel`, tono `improvement`);
  - `entryCount === 0` → «Sin errores» (tono `success`);
  - `pendingCount > 0` → «N pendientes»/«1 pendiente» (tono `pending`).
  
  Cuenta `entryCount` y no `errorCount` para «Sin errores», como la tabla del diseño: una clase con solo mejoras
  muestra «N mejoras».
- `ClassSessionsTable`: `<table>` con `<caption>` oculta «Tus clases», cabeceras Fecha, Clase, Duración, Errores,
  Mejoras y Pendientes; antes de cada grupo, una fila `<th colSpan={6} scope="colgroup">` con el mes. Fecha:
  `formatClassStart`; Clase: `Link` con `displayTitle`; Duración: `formatDuration`; Errores y Mejoras: el número;
  Pendientes: el número, o el `Badge` «Sin errores» si `entryCount === 0`. Sin `min-width`: seis columnas caben desde
  900 px.
- `formatClassStart(startedAt)`: «jue 8 oct · 18:00», con el mismo formato de día que `defaultTitle` de #5.

### 5. Contrato, mocks y tests

- `npm run api:sync` contra la rama de reinalx/mic-lessoner#24 (su primer commit es la spec).
- `classSessionHandlers` gana `list(overviews, { size })`, que pagina una lista de prueba y calcula `months` como el
  servidor, `listEmpty()`, `listUnavailable()`, `listPageUnavailable(page)` y una factoría de `ClassSessionOverview`
  tipada con `schema.d.ts`. Los tests que montan `/clases` registran uno de ellos.
- `useOnVisible` en los tests: un `IntersectionObserver` de prueba en `shared/test` que el test dispara a mano.
- Zona horaria fija en Vitest (`TZ=Europe/Madrid` en la configuración de test, si no lo está ya) para que los meses y
  las horas no dependan de la máquina; tiempo con `vi.useFakeTimers({ toFake: ['Date'] })` como #5.

## Risks / Trade-offs

- [Seis PRs de base sin mergear (#5, #6, #11, #12, #15 y #7)] → Se apila sobre la rama de #7. Si al empezar aún no
  existe, las tareas 1 a 3 (contrato, modelo y datos) pueden ir en una PR `Part of #8` sobre #6, y la pantalla, encima
  de #7, con `Closes #8`.
- [Posición de desplazamiento al volver del detalle] → Las páginas siguen en caché, pero el layout no restaura el
  desplazamiento (no hay `ScrollRestoration` y el contenedor que se desplaza es del layout). Queda fuera; si molesta,
  se resuelve en el layout para todas las pantallas.
- [Paginación por número de página] → Duplicados posibles si cambian las clases entre dos páginas: `flattenPages` los
  descarta. Una clase podría saltarse en ese caso hasta el siguiente refresco, que la trae.
- [Refrescar con varias páginas cargadas] → TanStack Query vuelve a pedir todas las páginas cargadas, una tras otra.
  Con 20 por página y uso personal, son pocas.
- [Textos sin diseño] «Cuando finalices una clase, aparecerá aquí.» y «No se han podido cargar más clases.» son
  provisionales.
- [«N mejoras» no sale hasta #10/#31] → Mientras toda entrada cuenta como error, `improvementCount` es `0`; los tests
  cubren el caso con datos de MSW.
