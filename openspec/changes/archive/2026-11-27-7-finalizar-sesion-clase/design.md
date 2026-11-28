## Context

- `main` tiene `4-acceso-sesion`: `AppLayout` (huecos `primaryAction` y `activeSession`, `handle.title`), `Sheet` (hoja
  inferior que desde 900 px es un diálogo centrado, sin variante a pantalla completa), `Menu`, `Badge`, `EmptyState`,
  `Skeleton`, `useToast`, `apiClient` con CSRF y `ApiError`, y MSW con `onUnhandledRequest: 'error'`. El router es
  `createBrowserRouter` de React Router 7, así que `navigate()` devuelve una promesa que se resuelve al terminar la
  navegación.
- Changes aprobados y sin mergear sobre los que construye, sin cambiar sus contratos:
  - `5-iniciar-sesion-clase` ([spa#5](https://github.com/reinalx/spa-lessoner/issues/5#issuecomment-6164723384)):
    `useActiveClassSession` (`['class-sessions', 'active']`), `displayTitle`, `defaultTitle`, `useNow`, `describeStart`,
    `formatDuration` («3 h 20 min», «3 h»), `stillInClass` (umbral de 3 h y «Sigo en clase» en `localStorage`),
    `ForgottenClassBanner` (su «Finalizar» lo añade #7), `EditClassSessionSheet` (invalida `['class-sessions']`),
    `Dialog` y `Alert` en `shared/ui`, `sessionFailure` y `classSessionHandlers`.
  - `6-entradas-clase-activa` ([spa#6](https://github.com/reinalx/spa-lessoner/issues/6#issuecomment-6168456658)):
    `useClassSessionEntries(id)` (`['class-sessions', id, 'entries']`, `dependsOn: ['entries']`), `ActiveClassHeader`
    con el hueco `actions` vacío para «Finalizar», `EntryCounters`, `countLabel`, `ClassEntries` (tarjetas o tabla
    según `useMediaQuery`), `EntryCard` y `markCorrection`, `handle.ownHeader`, y `ActiveClassSessionPage`, que con la
    clase en curso a `null` sustituye la ruta por «Clases». Su design deja anotado: «#7 tiene que navegar al resumen
    antes de vaciar la clase en curso de la caché».
  - `11-anadir-y-refrescar` ([spa#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032)):
    `invalidateDependentQueries(queryClient, 'entries')`; toda consulta que dependa de entradas declara
    `meta: { dependsOn: ['entries'] }` y no hay otro mecanismo de refresco.
  - `12-editar-entrada` ([spa#12](https://github.com/reinalx/spa-lessoner/issues/12#issuecomment-6168411239)):
    `useEntryEditor(entry, { onSaved, onGone })` (borrador, `submit()`, fallos, `onSaved(saved, { completed })`,
    invalida las dependientes), `ExplanationField`, `EditEntryButton` en la lista de #6.
  - `15-catalogo-etiquetas` ([spa#15](https://github.com/reinalx/spa-lessoner/issues/15#issuecomment-6168817022)):
    `TagPicker`, `TagList`, `TagChip`, `tagColor` y el borrador de edición con `tagIds`.
- Contrato de la `[BE]` reinalx/mic-lessoner#21 (change `21-finalizar-sesion-clase`), que se usa tal cual:

| Operación | Uso aquí | Respuestas que trata la SPA |
|---|---|---|
| `POST /api/class-sessions/{id}/finish` (`finishClassSession`), sin cuerpo | «Finalizar» | `200` `ClassSession` con `endedAt` · `409` `CLASS_SESSION_ALREADY_FINISHED` → ya finalizada · resto, fallo (red u otro) |
| `GET /api/class-sessions/{id}/summary` (`getClassSessionSummary`) | Cabecera, contadores, etiquetas y pendientes | `200` `ClassSessionSummary { session, durationMinutes, entryCount, errorCount, improvementCount, pendingCount, topTags: { tag, count }[] }` · `404` → no existe · resto, error |
| `GET /api/class-sessions/{id}/entries` (de #18) | Lista y texto del diálogo | `200` `ClassSessionEntries` |

  `topTags` llega ordenada y con 3 como mucho; `durationMinutes` cuenta minutos de reloj (18:00–19:05 son 65).

- Diseño: mesas `H19-*` (`H19-Finalizar-*` con `estado` confirmar/finalizando/error/olvidada, `H19-Resumen-*` con
  `estado` recien-finalizada/pasada/completada/sin-entradas, `H19-Completar-*`) y `H22-Detalle-*`, que es
  `H19-Resumen` en su estado «pasada».

## Goals / Non-Goals

**Goals:**
- Una pantalla de clase que no sepa si viene de finalizar: el aviso lo da quien finaliza, y #8 la reutiliza sin tocarla.
- Reutilizar sin duplicar: diálogo y textos de #5, cabecera, contadores y lista de #6, edición de #12 y etiquetas de
  #15.
- Respetar el orden de #6 al finalizar: primero navegar, después vaciar la clase en curso.

**Non-Goals:**
- Calcular pendientes o etiquetas más repetidas en la SPA (los da el servidor; ver el design de #21, §2).
- Listado de clases (#8).

## Decisions

### 1. Estructura

```
src/features/class-sessions/
├── api/classSessionsApi.ts              # + finishClassSession(id), getClassSessionSummary(id)
├── model/classSessionSummary.ts         # clave, pendingLabel, topTagBars, withEditedEntry
├── model/finishPrompt.ts                # texto del diálogo (con pendientes, sin, sin entradas, olvidada, desconocido)
├── model/time.ts                        # + formatTimeRange; formatDuration con minutos a dos cifras tras las horas
├── model/finishFailure.ts               # alreadyFinished | offline | unexpected
├── hooks/useFinishClassSession.ts
├── hooks/useClassSessionSummary.ts
├── components/FinishClassSessionButton.tsx   # botón «Finalizar» + diálogo; lo usan cabecera y aviso
├── components/FinishClassSessionDialog.tsx
├── components/ClassHeader.tsx           # base extraída de ActiveClassHeader (volver, título, líneas, acciones, menú)
├── components/ClassSummary.tsx          # contadores, TopTags, PendingEntriesCard / «Todo completado», NoMistakes
├── components/TopTags.tsx
├── components/PendingEntriesCard.tsx
├── components/CompletePendingSheet.tsx  # el flujo
├── components/PendingEntryStep.tsx      # una entrada: useEntryEditor + ExplanationField + TagPicker
├── pages/ClassSessionPage.tsx           # /clases/:id
├── paths.ts                             # + classSessionPath(id)
└── testing/classSessionHandlers.ts      # + finish y summary

src/features/entries/
└── components/EntryPhrases.tsx          # cabecera de EntryCard (tipo, «Pendiente», hora) y frases, exportada
```

`class-sessions` usa `entries` y `tags` por sus `index.ts`; ninguna de las dos conoce `class-sessions`.

### 2. Finalizar

- `FinishClassSessionButton({ session })` pinta el botón secundario «Finalizar» y es dueño del diálogo. Lo ponen
  `ActiveClassHeader` en su hueco `actions` (#6) y `ForgottenClassBanner` junto a «Sigo en clase» (#5).
- `FinishClassSessionDialog` usa el `Dialog` de #5 (`alertdialog`, foco en la acción principal, Escape → cancelar):
  «Seguir en clase» (secundario) y «Finalizar» (principal, `loading` con «Finalizando…»; con un fallo, «Reintentar»).
  Mientras la mutación está en curso, ignora el cierre. El fallo se pinta con el `Alert` de #5 dentro del diálogo.
- `finishPrompt({ session, entries, now, confirmedAt })` decide el texto (spec, «Texto de la confirmación»). Las
  entradas salen de `useClassSessionEntries(session.id)`, ya en caché en la pantalla y en el indicador, contando el
  `pending` de cada una (la regla es del servidor). «Olvidada» es la misma condición con la que `stillInClass` muestra
  «¿Sigues en clase?», para que el aviso y el diálogo digan lo mismo; la duración usa `useNow` y `formatDuration`.
- `useFinishClassSession()`: `networkMode: 'always'` como las mutaciones de #5. Al terminar bien, o con `409
  CLASS_SESSION_ALREADY_FINISHED`, `onFinished(session | null)`:
  1. `await navigate(classSessionPath(id), { replace: estamos en ACTIVE_CLASS_SESSION_PATH })`. Con `replace`, «Volver»
     desde el resumen no pasa por la clase en curso.
  2. Solo después, `setQueryData(['class-sessions', 'active'], null)` e `invalidateQueries(['class-sessions'])`, que
     también pide el resumen nuevo y, con #8, el listado.
  3. Borra la marca «Sigo en clase» de esa clase (`stillInClass`).
  4. Con `200`, toast `success` «Clase finalizada a las HH:MM» con el `endedAt` de la respuesta; con `409`, sin aviso.

  Así `ActiveClassSessionPage` ya está desmontada cuando la clase en curso pasa a `null` y no redirige a «Clases».
  Alternativa descartada: sustituir la clase en curso por la finalizada en la caché; el indicador y la pantalla de #6
  la tratarían como en curso.
- El aviso lo da el que finaliza (toast global), no la pantalla: la pantalla de una clase no necesita saber de dónde
  viene, y #8 la abre sin aviso. Alternativa descartada: `location.state` con la hora, que habría que limpiar para no
  repetirlo al recargar.
- `finishFailure(error)`: `alreadyFinished` (`ApiError` `409` con ese `code`), `offline` (`TypeError`) y `unexpected`.

### 3. Pantalla de una clase (`ClassSessionPage`)

- Ruta `clases/:id` con `handle: { title: 'Clase', ownHeader: true }`; `clases/en-curso` (estática) tiene prioridad.
  «Clases» queda marcada por la regla de #6 (`end` solo en `/`). En esta ruta la banda «Empezar clase» del móvil no se
  pinta (como en `H19-Resumen-movil`); en escritorio la tarjeta del menú lateral sí. Se hace con un `handle`
  `sessionIndicator: 'desktop'` que `AppLayout` lee junto a `ownHeader`.
- Datos: `useClassSessionSummary(id)` (`['class-sessions', id, 'summary']`, `meta: { dependsOn: ['entries'] }`,
  `staleTime` 30 s) y `useClassSessionEntries(id)` de #6. Las dos se refrescan al editar o completar entradas, y la
  primera además al editar el título (cuelga de `['class-sessions']`).
- Estados, por orden: `404` → `EmptyState` «Esta clase no existe.» con enlace a «Clases»; `session.endedAt === null` →
  `<Navigate to={ACTIVE_CLASS_SESSION_PATH} replace />`; sin datos y pidiendo → esqueleto con `aria-busy` y «Cargando
  la clase…» para lectores; error sin datos → «No se ha podido cargar la clase.» y «Reintentar» (`refetch` de las dos);
  datos → cabecera, `ClassSummary` y `ClassEntries`.
- `ClassHeader`: se extrae de `ActiveClassHeader` de #6 lo común («Volver» con su regla, título con `displayTitle`,
  líneas bajo el título, hueco `actions` y menú ⋮ con «Editar título y nota» y la cuenta en móvil).
  `ActiveClassHeader` pasa a usarlo con sus líneas («En curso · HH:MM», «Empezó…», nota) sin cambiar su
  comportamiento; la pantalla de una clase lo usa con `formatTimeRange(session, durationMinutes)` y la nota, sin
  acciones.
- `formatTimeRange`: «mar 13 oct · 18:00–19:05 · 1 h 05 min» con el mismo formato de fecha que `defaultTitle`.
  `formatDuration` de #5 pasa a escribir los minutos con dos cifras cuando hay horas («1 h 05 min», como el diseño);
  «3 h 20 min» y «3 h» no cambian, y sin horas sigue «45 min».
- `ClassSummary`:
  - `EntryCounters` de #6 con `errorCount` e `improvementCount` del resumen;
  - si `entryCount === 0`: «Clase sin errores» (con «sin errores» sobre el marcador amarillo) y su texto, y no se pintan
    etiquetas ni entradas;
  - `PendingEntriesCard` si `pendingCount > 0`: `pendingLabel` para singular y plural, y «Completarlas ahora»;
  - «Todo completado: no queda ninguna pendiente.» (`role="status"`, tono de éxito) si `pendingCount` es 0 y fue mayor
    que 0 durante esta visita (un `useRef`); sirve igual si se completan desde el flujo o editando en la lista;
  - `TopTags` si `topTags` no está vacía: lista ordenada con `TagChip`, una barra (`aria-hidden`) del color de texto de
    `tagColor` con ancho `count / max` y el número.
- Lista: «Entradas · N» y `ClassEntries` de #6, que ya trae `EditEntryButton` (#12) y `TagList` (#15).

### 4. Completar pendientes

- `CompletePendingSheet({ classSessionId, entries, onClose })`: al abrirse congela la lista de pendientes
  (`entries.filter(e => e.pending)`, de la más antigua a la más reciente, como en `H19-Completar`) y guarda el índice.
  Así no salta si una entrada deja de estar pendiente al guardarla.
- `Sheet` de `shared/ui` gana `size="full"`: en móvil ocupa toda la pantalla sin asa; desde 900 px es el mismo diálogo
  centrado, más ancho (640 px). La ✕ lleva el nombre accesible «Cerrar y volver al resumen». Mientras se guarda, se
  ignora el cierre (como `EditEntrySheet` de #12).
- Cabecera del contenido: «<i> de <N>» y una barra `role="progressbar"` («Pendientes recorridas», `aria-valuenow` = las
  ya recorridas).
- `PendingEntryStep`, montado con `key={entry.id}`: `EntryPhrases` de `entries` en solo lectura, `ExplanationField`
  desplegado y `TagPicker` con el borrador de `useEntryEditor(entry, { onSaved, onGone })`. Botones: «Saltar»
  (secundario) y «Guardar y siguiente» / «Guardar y terminar» (principal, «Guardando…»; con un fallo, «Reintentar»).
  Los avisos de fallo y la etiqueta borrada son los de #12 y #15.
  - `submit()` resuelve con la entrada (guardada o sin cambios) → avanza; si era la última, `onClose()`.
  - `onSaved(saved)`: `withEditedEntry` sustituye la entrada en la caché de `['class-sessions', id, 'entries']` y
    ajusta `pendingCount` del resumen según cambie `pending`. Es una corrección inmediata: el refresco de
    `invalidateDependentQueries`, que ya lanza `useEntryEditor`, la confirma (incluidas las etiquetas más repetidas).
    Sin ella, al volver al resumen se vería un instante la tarjeta de pendientes antes de «Todo completado».
  - `onGone()`: toast «Esta entrada ya no existe.» y avanza.
- Alternativa descartada: una ruta `/clases/:id/completar`. Daría «atrás» del navegador en móvil, pero obliga a recargar
  la lista congelada y un diálogo en escritorio sobre una ruta propia complica el layout.

### 5. Contrato, mocks y tests

- `npm run api:sync` contra la rama de reinalx/mic-lessoner#21 (su primer commit es la spec).
- `classSessionHandlers` gana `finishAccepted(session, onRequest?)`, `finishAlreadyFinished()`, `finishOffline()`,
  `finishUnavailable()`, `summary(id, data)`, `summaryNotFound(id)`, `summaryUnavailable(id)` y una factoría de
  `ClassSessionSummary` tipada con `schema.d.ts`; los tests que montan el layout con una clase finalizada registran sus
  handlers.
- Tiempo con `vi.useFakeTimers({ toFake: ['Date'] })` o `useNow` desde el test, como #5 y #6; ancho con `setViewport` de
  #6.

## Risks / Trade-offs

- [Cinco PRs de base sin mergear (#5, #6, #11, #12, #15)] → Se apila sobre el último del stack (#15, sobre #12). Si al
  empezar alguno aún no tiene rama, las tareas 1 a 3 (finalizar) solo necesitan #5 y #6, y pueden ir en una PR
  `Part of #7`; las 4 y 5 (resumen y completar), encima de #15, con `Closes #7`.
- [Textos del diálogo sin diseño] El diseño solo muestra el caso con pendientes y el de la clase olvidada. → «Has
  apuntado N entradas, todas completas.», «No has apuntado nada. Contará como una clase sin errores.», «Podrás completar
  después lo que haya quedado pendiente.», «No se ha podido finalizar la clase…», «Esta clase no existe.» y «No se ha
  podido cargar la clase.» son provisionales.
- [Navegar antes de vaciar la caché] Si alguien cambia el orden, la pantalla de #6 redirige a «Clases». → Un test de
  `useFinishClassSession` comprueba que la clase en curso solo pasa a `null` con la ruta ya en `/clases/<id>`, y otro de
  pantalla que se acaba en el resumen.
- [`formatDuration` cambia «1 h 5 min» por «1 h 05 min»] → Los casos de #5 («3 h 20 min», «3 h») no cambian; se añade
  el caso nuevo a sus tests.
- [`withEditedEntry` y el refresco a la vez] → El refresco trae los datos del servidor y sustituye la corrección; las
  dos dicen lo mismo salvo las etiquetas más repetidas, que solo cambian con el refresco.
- [`EntryPhrases` sale de `EntryCard`] → `EntryCard` pasa a usarlo; sus tests de #6 siguen en verde.
- [La banda de móvil oculta en el resumen] → Es lo que dibuja `H19-Resumen-movil`; en escritorio se puede empezar otra
  clase desde el menú lateral.
