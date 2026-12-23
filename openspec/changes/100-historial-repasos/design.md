## Context

Ver proposal.md (Why) y specs/. Lo que condiciona el diseño (código leído en `origin/main`, b6952ae; el índice de OpenLore es
del 21 de diciembre, anterior a la feature `practice`: conviene pasar `openlore analyze` antes de empezar):

- `PracticePage` pide el resumen con `usePracticeSummary`, que también usa el punto del menú en todas las pantallas, y pinta
  debajo `ProgressBand` (`MasteredCard` y `LevelLadder`, fijos) y `PastTestsEmpty`. `practiceTestHooks` invalida solo
  `['practice', 'summary']` al empezar, responder y abandonar.
- El detalle de una entrada es `/entradas/:id`, hija de «Registros». `EntryDetailRoute` recibe `renderClass`, un hueco que
  `app/router.tsx` rellena con `entryClassSlot` de `class-sessions`; `practice` ya importa de `entries`, así que `entries` no
  puede importar de `practice`. Mientras llega el detalle, `useEntryDetail` enseña la entrada del listado con `classSession`
  `undefined`.
- `detailOrigin.ts` marca el detalle abierto desde un resultado (`entryDetailFromResult`) y `useCloseEntryDetail` vuelve con
  `navigate(-1)` si está la marca.
- «Clases» ya tiene lista por páginas, agrupada por mes y con reintento al fallar una página (`useClassSessionList`,
  `groupByMonth`, `useOnVisible`), y «Etiquetas» la pantalla con flecha y sin barra inferior (`BackLink`, `mobileChrome:
  'hidden'`). El menú ya marca «Tests» como activa en `/tests/*`.
- Contrato de la `[BE]` (change `157-historial-repasos` de reinalx/mic-lessoner#157, design.md §2), todo `required`:
  - `GET /practice/progress` → `PracticeProgress {newEntries, levels: {level, entries}[5], masteredEntries, results:
    {completedTests, scorePercentage, tests} | null, strugglingEntries, topStruggling, finishedTests, lastTests}`;
  - `GET /practice/tests?timeZone&page&size` → `PracticeTestPage {items, months: {month, testCount}[], abandonedTests, page, size,
    totalElements, totalPages}`;
  - `GET /practice/entries?filter=STRUGGLING|MASTERED&page&size` → `PracticeEntryPage {items, page, size, totalElements,
    totalPages}`;
  - `PracticeTestOverview {id, status, finishedAt, questions, answered, scorePercentage, elapsedMs}`; `PracticeEntry {entryId,
    sentence, changes, review}`; `EntryReview {level, mastered, dueAt, masteredAt | null, correctAnswers, wrongAnswers}`;
  - `GET /entries/{id}` gana `review: EntryReview | null` (`null` = nueva).

## Goals / Non-Goals

**Goals:**
- Cada mesa de la página h155, a 390 px y a 1280 px, sin que la SPA aplique ninguna regla ni sume nada.
- Que responder, editar o eliminar se note en Tests, en las listas y en el detalle sin recargar.

**Non-Goals:**
- Cambiar la tarjeta de repaso, el punto del menú o la pantalla de resultado, salvo su botón con un repaso a medias.

## Decisions

### 1. Datos

- `usePracticeProgress` (`['practice', 'progress']`), `usePastTests` (`['practice', 'past-tests', timeZone]`) y
  `usePracticeEntries(filter)` (`['practice', 'entries', filter]`), las dos últimas con `useInfiniteQuery` y 20 por página. Todas
  con `meta: { dependsOn: ['entries'] }`; el progreso, con `refetchOnMount: 'always'`, como el resumen.
- `PracticePage` pide el resumen y el progreso a la vez, no uno detrás de otro. El resumen decide qué tarjeta se ve; el progreso,
  las secciones. Si falla solo el progreso, se puede seguir empezando un repaso.
- `refreshSummary` pasa a `refreshPractice`: invalida además `progress`, `past-tests` y `entries`, y los detalles de entrada
  (`['entries', 'detail']`), cuyo `review` cambia al responder. No invalida todo `['practice']`: volvería a pedir la pregunta que
  se está respondiendo.

### 2. Secciones de Tests

`components/progress/`: `LevelsSection`, `ResultsSection`, `StrugglingSection` y `PastTestsSection`, sobre una `Section` común
(título de 18 px, tarjeta y fila «Ver las N» al pie). Sustituyen a `ProgressBand`, `MasteredCard` y `LevelLadder`, que se borran;
`PastTestsEmpty` queda como estado vacío. `StrugglingRow`, `MasteredRow` y `PastTestRow` se comparten con las listas.

- `model/progressView.ts`, puro y con tests: alto de las barras (`round(6 + entradas / máximo × 54)` px en móvil y × 66 en
  escritorio; 4 px si no hay ninguna, también si el máximo es 0), textos con sus singulares y el texto alternativo de los
  porcentajes.
- Colores de los niveles, como tokens en `tokens.css`: `#C9CDD5` las nuevas y `#CDE7D6`, `#A3D3B4`, `#6FB78A`, `#3B8F5D` y `#166534`
  del 1 al 5.
- **Sin los gráficos de `metrics`** que proponía la #100: llevan ejes, periodos y tooltips, y estas barras son una fila de `div`
  con un alto, como en la mesa.

### 3. Listas completas

`PRACTICE_PAST_TESTS_PATH` (`/tests/anteriores`), `PRACTICE_STRUGGLING_PATH` (`/tests/se-resisten`) y `PRACTICE_MASTERED_PATH`
(`/tests/dominadas`), dentro de `AppLayout` con `{ ownHeader: true, mobileChrome: 'hidden' }`. Una `PracticeListPage` común pone la
cabecera, la carga, el error, el final de página y la nota; `PastTestsPage` y `PracticeEntriesPage` (una para las dos listas de
entradas) solo ponen las filas.

- El enlace de volver y la marca de origen pasan de `settings` a `shared`, y `monthKey` y `formatMonth` de `class-sessions` a
  `shared/format`: los usan ya dos features. `settings` y `class-sessions` no cambian de comportamiento.
- Los meses se unen por `month` al juntar páginas, con el `testCount` del servidor.
- Una lista vacía redirige a Tests (`<Navigate replace>`). La propuesta funcional no enlaza ninguna lista vacía, así que solo
  pasa al escribir la dirección o al quedarse sin nada; se evita inventar tres pantallas vacías.
- `H155-Repasos-escritorio` es la única mesa de lista en escritorio: las otras dos siguen su cabecera, su ancho y sus filas, y la
  carga y el error son los del móvil con 640 px como máximo. En las listas de entradas el error dice «tus entradas».

### 4. Bloque de repaso en el detalle

- `entries` define `EntryReviewSlot` (`{ review: EntryReview | null | undefined }`, con el tipo de `schema.d.ts`) y
  `EntryDetailRoute` gana `renderReview`, que se pinta encima de `renderClass`. `practice` exporta `entryReviewSlot`, y
  `app/router.tsx` los une, igual que `entryClassSlot`.
- `undefined` (aún no ha llegado) es un bloque en gris y `null`, «Nueva»: así una entrada repasada nunca dice «Nueva» un momento.
- `finishEditing` guarda en caché la entrada editada antes de que llegue el detalle nuevo: si ha cambiado `originalText` o
  `correctedText`, pone `review` a `null`; si no, conserva el que había. El detalle que se vuelve a pedir lo confirma.
- `model/reviewBlock.ts`, puro: nivel, tramos y el día de «Le toca» con `todayIn(deviceTimeZone())`.

### 5. Volver a donde se abrió

`entryDetailFromResult` y `openedFromResult` pasan a llamarse `entryDetailFromPractice` y `openedFromPractice`, y los usan también
Tests y las dos listas. `useCloseEntryDetail` no cambia. Las flechas de anterior y siguiente siguen el orden de «Registros», como
al abrirlo desde un resultado.

El resultado de un repaso no cambia: su X y «Volver a Tests» llevan a Tests, como fijó la #152; «atrás» vuelve a la lista.

### 6. Resultado con otro repaso a medias

La #152 dejó este caso fuera («#155») y ahora se llega a él con facilidad: `/tests/repaso` ya continúa el repaso que haya, pero el
botón diría «Empezar otro repaso». `NextStep` usa el texto del botón de Tests, «Continuar repaso», y «Tienes un repaso a medias»
debajo de la cifra. No hay mesa: son dos textos en el mismo sitio.

### 7. Escritorio y movimiento

- Rejilla de `H155-Tests-escritorio`: `repeat(auto-fit, minmax(min(100%, 380px), 1fr))`, 28 px entre filas y 20 px entre
  columnas. Con tres secciones, la última ocupa la fila entera; la mesa no tiene ese caso y así no queda un hueco.
- Entradas con la animación que ya usa `PracticePage`, a 0, 45, 85, 115 y 140 ms. El progreso que llega después de la tarjeta
  entra igual; al refrescar no se repite.

### 8. Contrato y mocks

El primer commit tras el change sincroniza el contrato con `npm run api:sync` desde `feat/157-historial-repasos`. Mientras no
esté, `testing/practiceProgressHandlers.ts` sirve las tres consultas, con las fábricas `practiceProgress`, `pastTest` y
`practiceEntry`, y `entryDetail(...)` de `entriesHandlers` gana `review: null`.

## Risks / Trade-offs

- [La SPA pide rutas que el backend publicado aún no tiene] → Se publica después de reinalx/mic-lessoner#157.
- [Con el detalle abierto desde una lista, editar o eliminar puede sacar esa entrada de ella] → Al cerrar, la lista ya está
  actualizada; eliminar desde el detalle sigue dejando «Registros» con «Deshacer», como en la #152.
- [Con todas las entradas eliminadas, Tests muestra solo su estado vacío aunque haya repasos anteriores] → Es lo que marca el
  diseño aprobado; `/tests/anteriores` los sigue mostrando.
- [Mover `BackLink` y los formatos de mes toca dos features más] → Solo cambian los imports; sus tests siguen igual.
