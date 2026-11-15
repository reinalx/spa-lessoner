## Context

- Changes aprobados y sin mergear sobre los que construye, sin cambiar sus contratos:
  - `9-registro-rapido` ([spa#9](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)):
    `useEntryCapture({ onSaved })`, `EntryDraft`, `toRequest`, `sameContent`, `keyForAttempt`, `saveFailure`,
    `draftStorage` (`lessoner.entries.unsavedDraft`, JSON con versión), `EntryForm`, `NewEntrySheet` y
    `AddEntryButton`.
  - `6-entradas-clase-activa` ([spa#6](https://github.com/reinalx/spa-lessoner/issues/6#issuecomment-6168456658)):
    `useClassSessionEntries` (`['class-sessions', id, 'entries']`), `ClassEntries`, `EntryCard`, `EntryTable`,
    `useMediaQuery`, el icono `lock`, `ClassDestination` (campo fijo) con las props `destination` y `onSaved` de
    `NewEntrySheet`/`AddEntryButton`, y `src/app/layout/EntryAction.tsx`, que las compone. Su §6 deja dicho que #75
    sustituirá `ClassDestination` por el campo con selector.
  - `11-anadir-y-refrescar` ([spa#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032)):
    `invalidateDependentQueries(queryClient, 'entries')` y `meta: { dependsOn: ['entries'] }`, único mecanismo de
    refresco tras crear, cambiar o eliminar entradas.
  - `12-editar-entrada` ([spa#12](https://github.com/reinalx/spa-lessoner/issues/12#issuecomment-6168411239)):
    `useEntryEditor(entry, { onSaved, onGone })`, `draftFromEntry`, `toEditRequest` (solo lo que cambia),
    `EditEntryForm`, `EditEntrySheet`, `EditEntryButton` y `saveFailure.notFound`. Su §2 deja a #75 el campo «Clase».
  - `7-finalizar-sesion-clase` ([spa#7](https://github.com/reinalx/spa-lessoner/issues/7#issuecomment-6169094985)):
    pantalla `/clases/:id` (`ClassSessionPage`, `classSessionPath`), `useClassSessionSummary(id)`
    (`['class-sessions', id, 'summary']`, con `session`) y `formatTimeRange`.
  - `8-listado-clases` ([spa#8](https://github.com/reinalx/spa-lessoner/issues/8#issuecomment-6174296375)):
    `listClassSessions({ page, size, timeZone })`, `useClassSessionList()` (`useInfiniteQuery`,
    `['class-sessions', 'list', { timeZone, size }]`, páginas de 20, `dependsOn: ['entries']`), `flattenPages`,
    `groupByMonth`, `monthKey`, `formatMonth` («Octubre 2026») y `deviceTimeZone`. Su proposal ya prevé que el selector
    de #75 los reutilice.
  - `5-iniciar-sesion-clase`: `useActiveClassSession` (`['class-sessions', 'active']`, que #6 hace depender de
    `entries`), `displayTitle`, `useNow`.
- `main` tiene en `shared/ui` `Sheet`, `Menu`, `Badge` (tonos `error`, `improvement`, `pending`, `success`) y
  `useToast` con `action: { label, onClick }`, que ya sirve para «Deshacer».
- Contrato de reinalx/mic-lessoner#77 (change `77-asignar-clase-entrada`), que se usa tal cual:

| Operación | Petición | Respuestas que trata la SPA |
|---|---|---|
| `POST /api/entries` (`registerEntry`) | `RegisterEntryRequest` + `classSession?: { id: string \| null }` | `201`/`200` `Entry` (con `classSessionId`) · `409` `CLASS_SESSION_ALREADY_ACTIVE` (`details.activeSession`) o `IDEMPOTENCY_KEY_REUSED` · `404` `CLASS_SESSION_NOT_FOUND` · los de #9 |
| `PATCH /api/entries/{id}` (`editEntry`) | `EditEntryRequest` + `classSession?: { id: string \| null }` | `200` `Entry` · `409` `CLASS_SESSION_ALREADY_ACTIVE` · `404` `ENTRY_NOT_FOUND` o `CLASS_SESSION_NOT_FOUND` · los de #12 |
| `GET /api/class-sessions` (`listClassSessions`, de #24) | `timeZone`, `page`, `size` | `200` `ClassSessionPage { items: ClassSessionOverview[], months, page, size, totalElements, totalPages }`, solo clases finalizadas, de la más reciente a la más antigua |

  Ausente, `classSession` deja que el servidor decida (alta: la clase en curso o ninguna) o no cambia la clase
  (edición). `{ id: null }` es «sin clase». Con una clase en curso, el servidor rechaza cualquier otra elección.
- Diseño: mesas `H75-*` (estados `en-clase`, `sin-clase`, `selector`, `pasada`, `editar`, `editar-en-clase` de
  `H75-Hoja-movil`; `H75-Dialogo-escritorio`, `H75-Movida-*`) y `<!-- design: 76 -->`.

## Goals / Non-Goals

**Goals:**
- Un único campo «Clase» para registrar y editar, con sus tres estados (fijo, «Sin clase» y clase elegida), sin que
  `entries` dependa de `class-sessions`.
- Reutilizar la consulta paginada de #8 para el selector, compartiendo caché con la pestaña «Clases».
- Que la regla de la clase en curso la decida el servidor: la SPA la refleja y reacciona a su `409`.

**Non-Goals:**
- Un `GET /api/class-sessions/{id}`: no hace falta (§4).
- Cambiar la clase de varias entradas a la vez, o desde la lista sin abrir la edición.

## Decisions

### 1. Dónde vive cada pieza

`class-sessions` usa `entries` (por su `index.ts`); `entries` no conoce `class-sessions`. El campo vive en
`class-sessions`, porque necesita la clase en curso y el listado; los formularios de `entries` le dejan un hueco.

```
src/features/entries/
├── model/entryDraft.ts         # EntryDraft + classSessionId; toRequest y sameContent con la clase
├── model/entryEdit.ts          # draftFromEntry y toEditRequest con la clase
├── model/draftStorage.ts       # versión 2: guarda la clase; la versión 1 se lee con classSessionId null
├── model/saveFailure.ts        # + classInProgress (409 CLASS_SESSION_ALREADY_ACTIVE) y classNotFound (404)
├── model/classFieldSlot.ts     # tipo ClassFieldSlot
├── hooks/useEntryCapture.ts    # clase en el borrador, se conserva tras guardar, reacciona a 409/404
├── hooks/useEntryEditor.ts     # clase en el borrador; onSaved recibe movedFrom
├── components/EntryForm.tsx, EditEntryForm.tsx   # pintan renderClassField arriba
├── components/NewEntrySheet.tsx, AddEntryButton.tsx, EditEntrySheet.tsx, EditEntryButton.tsx
├── components/EntryPhrases.tsx (de #7), EntryCard.tsx, EntryTable.tsx   # prop loggedLate
└── index.ts                    # + ClassFieldSlot, editEntry

src/features/class-sessions/
├── model/loggedLate.ts         # isLoggedLate(occurredAt, session)
├── model/classPicker.ts        # pickerGroups(pages, timeZone), classSlot(session) «mar 13 oct · 18:00–19:05»
├── hooks/useClassSessionLabel.ts   # título y franja de una clase por id (§4)
├── hooks/useEntryMovedNotice.ts    # navegar, «Movida a…» / «Quitada de…» y «Deshacer»
├── components/ClassSessionField.tsx    # el campo: fijo, «Sin clase» o elegida, «Cambiar» y avisos
├── components/ClassSessionOptions.tsx  # listbox: «Sin clase», meses, clases, «Ver clases anteriores», estados
├── components/ClassSessionPicker.tsx   # panel en la hoja (móvil) o Popover (escritorio)
├── components/ClassEntries.tsx (de #6) # pasa loggedLate, renderClassField y onMoved a sus entradas
└── index.ts                    # + ClassSessionField, classSessionFieldSlot, useEntryMovedNotice

src/shared/ui/
├── Popover.tsx                 # panel anclado: clic fuera, Escape y foco de vuelta (lógica extraída de Menu)
└── Badge.tsx                   # + tono neutral (gris)
```

- `ClassFieldSlot` (en `entries`): `(props: { value: string | null; onChange(id: string | null): void; mode: 'new' |
  'edit'; entry?: Entry; disabled: boolean }) => ReactNode`. `NewEntrySheet`, `AddEntryButton`, `EditEntrySheet` y
  `EditEntryButton` reciben `renderClassField?: ClassFieldSlot` y lo pasan al formulario, que lo pinta arriba. Sin él,
  los formularios se ven como en #9 y #12.
- Sustituye a `destination` y `ClassDestination` de #6: su aspecto fijo pasa a ser el estado «en curso» de
  `ClassSessionField`. El aviso de guardado sigue dependiendo de la respuesta (`entry.classSessionId`), como en #6.
- `classSessionFieldSlot` es el `ClassFieldSlot` que pinta `ClassSessionField`. Lo pasan `EntryAction` (`src/app`) a la
  hoja global y `ClassEntries` a sus `EditEntryButton`. Las pantallas futuras con «Editar entrada» (tabla de
  registros, detalle) lo pasarán igual.

### 2. Datos del selector: el listado de #8

- `ClassSessionOptions` usa `useClassSessionList()` de #8, así que comparte caché con «Clases» y se refresca con lo
  mismo (finalizar, título y nota, `dependsOn: ['entries']`). La consulta se monta al abrir el selector, no al abrir
  el formulario: la hoja se abre muchas veces en clase y casi nunca se cambia la clase.
- «Las clases recientes» son la primera página (20, el tamaño de #8). «Ver clases anteriores» es `fetchNextPage()` y
  se ve mientras `hasNextPage`. Las clases nuevas se añaden debajo, en su mes.
- `pickerGroups(pages, timeZone)` reutiliza `flattenPages` y `groupByMonth` de #8 y se queda con `session` de cada
  `ClassSessionOverview`. La cabecera es solo `formatMonth` («Octubre 2026»), sin el número de clases, como en
  `H75-Hoja-movil`.
- Cada fila: `displayTitle(session)` y `classSlot(session)`, la parte de fecha y franja de `formatTimeRange` de #7 sin
  la duración («mar 13 oct · 18:00–19:05»).
- El servidor solo devuelve clases finalizadas, así que no hace falta filtrar la clase en curso; además, con una clase
  en curso el selector no se abre.
- Si #8 aún no está en la base al implementar este change, se crean `listClassSessions` y `useClassSessionList`
  exactamente como los define `8-listado-clases` (§2 de su design), y #8 los reutiliza.

### 3. `ClassSessionField`

Estados, según `useActiveClassSession` (#5) y `mode`:

| Situación | Se ve | `value` |
|---|---|---|
| Hay clase en curso, `new` | La clase en curso, «En curso», candado, «Mientras la clase esté en curso, lo que apuntes se guarda en ella.» | Si no es `null`, el campo llama a `onChange(null)`: la elección no se envía |
| Hay clase en curso, `edit` | La clase de la entrada (o «Sin clase»), candado, «Podrás cambiar la clase de esta entrada cuando termine la que está en curso.» | Vuelve a `entry.classSessionId` |
| Sin clase en curso, `value` `null` | Icono gris, «Sin clase», «No se agrupa en ninguna clase», «Cambiar» | — |
| Sin clase en curso, `value` = id | Icono amarillo, título y franja, «Cambiar», y el aviso de fecha (abajo) | — |
| La clase en curso aún se está pidiendo | «Sin clase» (o la de la entrada) con «Cambiar» deshabilitado | — |
| La consulta de la clase en curso falla | Como «sin clase en curso»: el servidor hace cumplir la regla | — |

- Avisos de fecha, con `isLoggedLate` (§5) y `useNow` (#5, avanza cada minuto):
  - `new` con una clase elegida: «Se apuntará hoy a las HH:MM, después de que terminara la clase. Aparecerá marcada así
    en ella.». Una clase del listado siempre está finalizada, así que el aviso sale siempre que se elige una;
  - `edit` con una clase distinta de la de la entrada y `isLoggedLate(entry.occurredAt, clase)`: «Conserva su fecha,
    mar 13 oct a las 18:14, posterior a esa clase. Aparecerá como apuntada después.».
- El aviso va bajo el campo con `aria-live="polite"`, y «Cambiar» lleva el nombre accesible «Cambiar la clase,
  ahora: <clase>».
- `ClassSessionPicker`:
  - en móvil (`useMediaQuery('(min-width: 900px)')` falso), un panel que cubre el contenido de la hoja (el `Sheet` sigue
    abierto y su contenido pasa a `position: relative`), con título «¿De qué clase es?» y «Volver». Así se ve como en
    `H75-Selector-movil` sin abrir un diálogo dentro de otro;
  - en escritorio, `Popover` anclado bajo el campo, dentro del diálogo, con desplazamiento propio si no cabe.
  - `ClassSessionOptions` es un `role="listbox"` con `role="option"` y `aria-selected` (la marcada con el círculo
    relleno del diseño), flechas, Inicio/Fin e Intro; las cabeceras de mes son `role="presentation"` con el texto en
    `aria-label` del grupo (`role="group"`). Elegir llama a `onChange(id)`, cierra y devuelve el foco a «Cambiar».
  - Estados: «Sin clase» siempre arriba y elegible; carga → tres filas `Skeleton`; vacío → «Aún no tienes clases
    anteriores.»; error → «No se han podido cargar las clases.» y «Reintentar» (`refetch`); fallo al cargar más → lo
    cargado se queda y «Ver clases anteriores» pasa a «Reintentar».
- `Popover` sale de la lógica de cierre de `Menu` (clic fuera, Escape, Tab y foco de vuelta); `Menu` pasa a usarlo sin
  cambiar su comportamiento ni sus tests.

### 4. Título de la clase de una entrada: sin endpoint nuevo

En «Editar entrada» el campo necesita el título y la franja de `entry.classSessionId`, que puede no estar en las
páginas cargadas. `useClassSessionLabel(id)`:

1. lo busca en la caché: la clase en curso, las páginas del listado de #8 y los resúmenes `['class-sessions', id,
   'summary']` de #7. Desde una pantalla de clase (el caso habitual) ya está ahí;
2. si no está, usa `useClassSessionSummary(id)` de #7, que trae `session`. Mientras carga, el campo muestra un
   esqueleto en el nombre; si falla, «Clase» sin franja, y se puede cambiar igual.

No se añade `GET /api/class-sessions/{id}` en #77: el resumen ya devuelve la clase, este caso es poco frecuente (editar
fuera de su clase) y añadir una operación solo para un título amplía el contrato sin necesidad. Si la tabla de
registros necesitara el título de muchas clases a la vez, lo resolverá esa historia en su listado.

### 5. «Apuntada después» la calcula la SPA

`isLoggedLate(occurredAt, session)` = `session.endedAt !== null && Date.parse(occurredAt) > Date.parse(session.endedAt)`.
Es el único sitio de la regla, y lo usan el aviso del campo y la lista. Por qué en la SPA y no en el servidor (lo mismo
explica el design de #77, §6):

- compara dos datos que ya están en el contrato y no cambian (`occurredAt` lo pone el servidor y no se edita; `endedAt`
  es fijo una vez finalizada la clase), y dentro de una clase la SPA ya tiene los dos;
- el formulario necesita la regla antes de guardar, cuando la entrada aún no existe, así que estaría en la SPA de todos
  modos;
- en `Entry` obligaría a consultar la clase en cada endpoint que devuelve entradas, para un dato que solo se pinta
  dentro de una clase.

La precisión de milisegundos no afecta: el servidor garantiza que una entrada registrada durante su clase nunca es
posterior a su fin (bloqueo de #18 y #21), y una asignada después lo es por mucho más de un milisegundo.

- `ClassEntries` (de #6) recibe la clase (`session`): `ClassSessionPage` de #7 le pasa `summary.session` y
  `ActiveClassSessionPage` de #6 la clase en curso (`endedAt` `null`: nunca marca). Para cada entrada pasa
  `loggedLate` a `EntryCard` y `EntryTable`.
- `EntryPhrases`/`EntryCard` y `EntryTable` con `loggedLate`: `Badge` `neutral` «Apuntada después» y la fecha con la
  hora («mar 13 oct · 18:14», mismo formato de fecha que `defaultTitle`) en lugar de solo «HH:MM».

### 6. Registro (`useEntryCapture`)

- `EntryDraft` gana `classSessionId: string | null` (`null` = «Sin clase»). `toRequest` añade
  `classSession: { id }` solo si no es `null`: «Sin clase» se envía sin `classSession`, así que, si mientras tanto
  empieza una clase, la entrada va a ella como manda la regla.
- `sameContent` compara también la clase, así que cambiarla tras un fallo usa una clave nueva (el servidor la incluye
  en la huella) y reintentar con la misma la reutiliza.
- Tras guardar, se vacían las frases y la explicación como en #9, pero se conserva `classSessionId` mientras la hoja
  siga abierta: apuntar varias entradas de una clase pasada es el caso habitual. Al cerrar la hoja sin borrador
  pendiente, vuelve a `null`, para que la siguiente vez no se apunte sin querer en una clase pasada.
- `draftStorage` pasa a la versión 2 con la clase; un borrador de la versión 1 se lee con `classSessionId: null`.
- Fallos nuevos de `saveFailure`:
  - `classInProgress` (`409 CLASS_SESSION_ALREADY_ACTIVE`): conserva el borrador, pone `classSessionId` a `null`,
    borra el último intento (la siguiente petición lleva otra clave), muestra «Ha empezado una clase. La entrada se
    guardará en ella.» (`role="alert"`) y llama a `invalidateDependentQueries(queryClient, 'entries')`, que vuelve a
    pedir la clase en curso (#6 la hace depender de `entries`): el campo pasa a fijo sin más código. El botón vuelve a
    «Guardar»;
  - `classNotFound` (`404 CLASS_SESSION_NOT_FOUND`): igual, con «Esa clase ya no existe. Elige otra.».
  - `IDEMPOTENCY_KEY_REUSED` sigue como en #9.

### 7. Edición (`useEntryEditor`) y «Movida a…»

- `draftFromEntry` toma `entry.classSessionId`; `toEditRequest` añade `classSession: { id }` solo si cambió. Sin otros
  cambios, también se envía.
- `onSaved(saved, { completed, movedFrom })`: `movedFrom` es la clase anterior (`string | null`) si cambió, o
  `undefined`.
- Fallos nuevos: `classInProgress` → aviso «Hay una clase en curso: podrás cambiar la clase de esta entrada cuando
  termine.», la clase vuelve a la de la entrada e `invalidateDependentQueries`; `classNotFound` → «Esa clase ya no
  existe. Elige otra.» y la clase vuelve a la de la entrada. El resto de lo editado se queda.
- `EditEntrySheet`/`EditEntryButton` reciben `onMoved?(saved, movedFrom)`. Si la clase cambió y hay `onMoved`, la hoja
  se cierra y llama a `onMoved` en lugar del aviso «Cambios guardados.».
- `useEntryMovedNotice()` (en `class-sessions`) devuelve el `onMoved` que pasa `ClassEntries`:
  1. a otra clase: `navigate(classSessionPath(saved.classSessionId))` y aviso «Movida a «<título>»» con
     `action: { label: 'Deshacer' }`;
  2. sin clase: se queda en la pantalla y avisa «Quitada de «<título anterior>»» con «Deshacer»;
  3. los títulos salen de `useClassSessionLabel` sobre la caché; si no están, «Movida a otra clase» y «Entrada sin
     clase».
  4. «Deshacer»: `editEntry(saved.id, { classSession: { id: movedFrom } })` (de `entries`), después
     `invalidateDependentQueries(queryClient, 'entries')` y, si había navegado, `navigate(-1)`. Si falla, toast de error
     «No se ha podido deshacer el cambio.».
- El refresco de las dos clases (lista, contadores, resumen) y del listado lo hace `invalidateDependentQueries`, que ya
  llama `useEntryEditor` al guardar (#12): todas esas consultas declaran `dependsOn: ['entries']` (#6, #7, #8).

### 8. Contrato, mocks y tests

- `npm run api:sync` desde la rama de reinalx/mic-lessoner#77 (su primer commit es la spec).
- `entriesHandlers`: `registered` y `edited` aplican `classSession` a `classSessionId`; `registerClassInProgress(session)`
  y `editClassInProgress(session)` (`409` con `details.activeSession`), `registerClassNotFound` y `editClassNotFound`
  (`404`). `classSessionHandlers` reutiliza `list…` de #8 para las páginas.
- Tests unitarios: `isLoggedLate`, `pickerGroups`, `classSlot`, `toRequest`/`sameContent`/`toEditRequest` con la clase,
  `draftStorage` v1 → v2 y `saveFailure`. Tests de componentes con Testing Library, `user-event` y MSW, uno por
  escenario de las specs, en 390 px y en escritorio con `setViewport` de #6. Tiempo fijado con `useNow` o
  `vi.useFakeTimers({ toFake: ['Date'] })`.

## Risks / Trade-offs

- [Seis PRs de base sin mergear] #5, #9, #11, #6, #12, #7 y, para el listado, #8. → Se apila sobre la rama de #8 (que
  va encima de #7). Si #8 aún no tiene rama, se apila sobre #7 y se crean `listClassSessions`/`useClassSessionList`
  como los define #8 (§2). El contrato sale de la rama de #77 y, mientras no esté, se trabaja contra MSW.
- [Cambia la API de componentes de #6] `destination` y `ClassDestination` pasan a `renderClassField` y
  `ClassSessionField`. → Lo prevé el §6 de #6; sus tests de la hoja con clase en curso se mantienen y pasan a montar el
  campo nuevo.
- [La caché de la clase en curso puede estar desfasada] → El servidor decide; el `409` trae la clase y la SPA la vuelve
  a pedir. Lo escrito no se pierde.
- [Conservar la clase tras guardar] Se podría apuntar sin querer en una clase pasada. → Solo mientras la hoja está
  abierta y el campo la muestra arriba, con su aviso de fecha.
- [Textos no fijados por el diseño] «Quitada de «…»», «Movida a otra clase», «Ha empezado una clase…», «Hay una clase
  en curso…», «Esa clase ya no existe…», «Aún no tienes clases anteriores.», «No se han podido cargar las clases.» y
  «No se ha podido deshacer el cambio.» son provisionales.
- [Entradas anteriores al inicio de su clase] Mover una entrada a una clase posterior a su fecha está permitido y no se
  marca (la regla aprobada solo marca las posteriores al fin). Sale al final de la lista.
- [El resumen como respaldo del título] Editar fuera de su clase pide el resumen de esa clase para el título. → Caso
  poco frecuente; se cachea 30 s.
