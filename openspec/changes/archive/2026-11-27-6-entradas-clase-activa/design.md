## Context

- `4-acceso-sesion` ya está en `main`: `AppLayout` con los huecos `primaryAction` y `activeSession`, la barra superior
  con el título de la ruta (`handle.title`) y el menú «Más opciones» (solo en móvil) con `LogoutMenuItem`, la
  navegación con `NavLink … end`, `Sheet`, `Menu`/`MenuItem`, `Badge` (tonos `error`, `improvement`, `pending`),
  `EmptyState`, `Skeleton`, `useToast` y MSW con `onUnhandledRequest: 'error'`. El `matchMedia` de los tests responde
  `matches: true` a cualquier consulta.
- Changes aprobados y sin mergear sobre los que construye, sin cambiar sus contratos:
  - `5-iniciar-sesion-clase` ([spa#5](https://github.com/reinalx/spa-lessoner/issues/5#issuecomment-6164723384)):
    feature `class-sessions` con `useActiveClassSession` (`['class-sessions', 'active']`, `staleTime` 30 s),
    `displayTitle`, `useNow`, `formatElapsed`, `describeStart`, `ClassSessionIndicator` (`ActiveClassBanner`,
    `ForgottenClassBanner`), `EditClassSessionSheet`, `ACTIVE_CLASS_SESSION_PATH` (`/clases/en-curso`, hoy con
    `PlaceholderPage`) y `classSessionHandlers`.
  - `9-registro-rapido` ([spa#9](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)): feature
    `entries` con `useEntryCapture({ onSaved })`, `EntryForm`, `NewEntrySheet`, `AddEntryButton` en el `primaryAction`,
    `draftStorage` (`lessoner.entries.unsavedDraft`), `entriesQueryKeys.all` y `entriesHandlers` tipados.
  - `11-anadir-y-refrescar` ([spa#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032)):
    `src/shared/api/dependentQueries.ts` con `invalidateDependentQueries(queryClient, 'entries')`, que `useEntryCapture`
    llama al guardar. Invalida las consultas con clave `['entries', …]` y las que declaran
    `meta: { dependsOn: ['entries'] }`. Es el único mecanismo de refresco tras guardar una entrada.
- Contrato de reinalx/mic-lessoner#18 (change `18-entradas-clase-activa`), que se usa tal cual:

| Operación | Uso aquí | Respuestas que trata la SPA |
|---|---|---|
| `GET /api/class-sessions/{id}/entries` (`listClassSessionEntries`) | Lista y contadores de la pantalla y contadores del indicador | `200` `ClassSessionEntries { errorCount, improvementCount, entries: Entry[] }` · resto, error de carga |
| `POST /api/entries` (`registerEntry`, de #28) | Sin cambios en la petición | `Entry` gana `classSessionId: string \| null` |
| `GET /api/class-sessions/active` (de #15) | Cabecera | `200` `ClassSession` · `204` sin clase |

  `entries` llega ya ordenada (la más reciente arriba). Mientras no exista el tipo, `improvementCount` vale `0`. La
  clase de una entrada la asigna el servidor: la SPA nunca la envía.
- Diseño: mesas `H16-*` y decisiones `<!-- design: 17 -->`; campo «Clase» con clase en curso de
  `<!-- design: 76 -->`.

## Goals / Non-Goals

**Goals:**
- Que la pantalla, el indicador y la hoja muestren lo que dice el servidor y se pongan al día con el mecanismo de
  #11, más la inserción inmediata que #11 deja a esta historia.
- Reutilizar `useEntryCapture` sin duplicar su lógica, y dejar en `entries` piezas que reutilizarán #7, #8, #10 y #45
  (tarjeta, tabla, tipo).

**Non-Goals:**
- Mostrar la entrada antes de que responda el servidor (optimista) o una cola sin conexión.
- Selector de clase, «Finalizar» y etiquetas (ver proposal.md).

## Decisions

### 1. Dónde vive cada pieza

`class-sessions` usa `entries` (a través de su `index.ts`); `entries` no conoce `class-sessions`. Lo que necesita de las
dos lo compone `src/app`.

```
src/features/class-sessions/
├── api/classSessionsApi.ts            # + listClassSessionEntries(id)
├── model/classSessionEntries.ts       # clave, withSavedEntry(data, entry), countLabel(n, kind)
├── hooks/useClassSessionEntries.ts    # GET /class-sessions/{id}/entries
├── hooks/useRecordSavedEntry.ts       # inserta en la caché la entrada guardada
├── hooks/useNewlyAdded.ts             # ids nuevos, resaltados unos segundos
├── components/ActiveClassHeader.tsx   # volver, título, tiempo, inicio, nota, hueco de acciones y menú ⋮
├── components/EntryCounters.tsx       # dos bloques grandes; variante compacta en escritorio
├── components/ClassEntries.tsx        # EntryCard en móvil / EntryTable en escritorio y estado vacío
├── pages/ActiveClassSessionPage.tsx
└── index.ts                           # + ActiveClassSessionPage, useRecordSavedEntry

src/features/entries/
├── model/entryKind.ts                 # entryKind(entry): 'error' | 'improvement'
├── model/correctionMarks.ts           # markCorrection(original, corrected): { before, marked, after }
├── components/EntryCard.tsx
├── components/EntryTable.tsx
├── components/EntryPhraseFields.tsx   # campos compartidos por EntryForm e InlineEntryForm
├── components/InlineEntryForm.tsx
├── components/ClassDestination.tsx    # campo «Clase» fijo
└── index.ts                           # + EntryCard, EntryTable, InlineEntryForm, entryKind, tipo EntryDestination
```

### 2. Datos y refresco

- `useClassSessionEntries(id)`: clave `['class-sessions', id, 'entries']`, que cuelga de `['class-sessions']` como pedía
  #5, con `meta: { dependsOn: ['entries'] }` y `staleTime` de 30 s. La usan la pantalla y el indicador, así que
  comparten caché.
- `useActiveClassSession` (de #5) declara también `meta: { dependsOn: ['entries'] }`. Al guardar una entrada se vuelve
  a pedir la clase en curso: si el servidor la dejó sin clase (la clase terminó en otro dispositivo) o en otra, la hoja
  y la pantalla lo reflejan sin más lógica. Invalidar ignora el `staleTime`.
- No hay otro mecanismo de refresco: tras `201` o `200`, `useEntryCapture` llama a `invalidateDependentQueries` (de
  #11) y después a `onSaved(entry)`.
- **Inserción inmediata** (la «actualización optimista» que #11 deja para esta historia): `useRecordSavedEntry()`
  devuelve `(entry) => void`. Si `entry.classSessionId` no es `null` y hay datos en caché para esa clase,
  `setQueryData` con `withSavedEntry`: pone la entrada arriba si no estaba y suma 1 al contador de su `entryKind`. El
  refresco que ya está en marcha lo confirma con los datos del servidor. Lo usan el formulario fijo (`onSaved`) y la
  hoja global (compuesta en `src/app`, §6).
- El esqueleto solo sale mientras no hay datos (`isPending`), nunca durante un refresco, como fija la regla de #11.
- Si #6 se implementa antes que #11, crea `dependentQueries.ts` y su uso en `useEntryCapture` exactamente como los
  define `11-anadir-y-refrescar` (§1 de su design), y #11 los reutiliza.

### 3. Pantalla `ActiveClassSessionPage`

- Ruta `clases/en-curso` con `handle: { title: 'Clase en curso', ownHeader: true }`; sustituye al `PlaceholderPage`.
- `AppLayout` no pinta su barra superior en las rutas con `handle.ownHeader` (la cabecera es de la página, y en
  escritorio `main` sube a esa fila). La navegación solo usa `end` en `/`, para que «Clases» se marque también en
  `/clases/en-curso` y, después, en el detalle de #8.
- `ClassSessionIndicator` (de #5) no se pinta en `ACTIVE_CLASS_SESSION_PATH` (`useMatch`).
- Estados, por orden:
  1. `useActiveClassSession` responde `null` → `<Navigate to="/clases" replace />`.
  2. Alguna consulta sin datos y pidiendo → esqueleto (título, contadores y dos tarjetas) con «Cargando la clase…»
     solo para lectores de pantalla y `aria-busy`.
  3. Alguna consulta en error y sin datos → «Clase en curso», el aviso `Alert` de #5 y «Reintentar» (`refetch` de las
     dos).
  4. Datos → cabecera, contadores, formulario fijo (escritorio) y `ClassEntries`.
- `ActiveClassHeader`:
  - «Volver»: un `Link`/botón con el icono nuevo `back`; en móvil solo icono (nombre accesible «Volver»), en
    escritorio icono y texto. Hace `navigate(-1)` si la entrada del historial no es la primera
    (`location.key !== 'default'`), y si no, va a `/clases`.
  - Título `displayTitle(session)` (`h1`, con puntos suspensivos en móvil); «En curso · `formatElapsed`» con `useNow`;
    «Empezó a las HH:MM» hoy, o «Empezó » + `describeStart` otro día; la nota en una línea.
  - `actions`: hueco antes del menú, vacío aquí. reinalx/spa-lessoner#7 pinta en él «Finalizar», como hace en el aviso
    «¿Sigues en clase?» de #5.
  - Menú `Menu` «Más opciones» con `MenuItem` «Editar título y nota» (icono `edit`), que abre `EditClassSessionSheet`,
    y, solo en móvil, los elementos de cuenta que le pasa la app (`accountMenu`, que es `LogoutMenuItem`). Así
    `class-sessions` no importa `auth`. El menú se ve también en escritorio, porque «Editar título y nota» solo está
    aquí, pero sin «Cerrar sesión», que en escritorio ya está en el menú lateral (el mismo criterio por el que
    `AppLayout` esconde su ⋮ en escritorio).
- `EntryCounters` usa `countLabel`: «1 error», «N errores», «1 mejora», «N mejoras».

### 4. Lista, tarjeta y tabla

- `useMediaQuery('(min-width: 900px)')` (nuevo en `shared/ui`, con `matchMedia` y su evento `change`) elige
  `EntryCard` o `EntryTable`, y si se pinta el formulario fijo. Se descarta pintar las dos versiones y esconder una con
  CSS: duplicaría las entradas y los campos (el formulario fijo tendría estado y borrador escondidos en móvil).
- `EntryCard` (`entries`): tarjeta del sistema base. Tipo con `Badge` según `entryKind`; «Pendiente» si `pending`; hora
  `HH:MM` local de `occurredAt`; lo que se dijo tachado en naranja (error) o en gris (mejora); la forma correcta con
  `markCorrection`, y la explicación si la tiene. Prop `highlighted` para el borde amarillo.
- `markCorrection`: parte las frases en palabras, con la puntuación final como pieza aparte, quita el prefijo y el
  sufijo comunes y resalta lo que queda de la forma correcta. «She explained me the problem.» → «She explained the
  problem to me.» resalta «the problem to me». Sin cambios, no resalta nada; sin nada en común, resalta toda la frase.
  Se descarta un diff palabra a palabra (LCS): marca varios trozos sueltos y el diseño muestra uno.
- `EntryTable` (`entries`): «Hora», «Tipo», «Lo que dije», «Cómo se dice», «Etiquetas» (de momento, solo «Pendiente»),
  dentro de una caja con desplazamiento horizontal y `min-width` 720 px. Prop `highlightedIds` para la fila resaltada.
- `entryKind(entry)` devuelve `'error'` mientras `Entry` no tenga `type`. Es el único sitio que cambiará
  reinalx/spa-lessoner#10.
- `useNewlyAdded(ids)`: recuerda los ids de la primera carga; los que aparecen después se resaltan 4 s. Vale igual para
  lo guardado en el formulario fijo, en la hoja o en otro dispositivo, y no acopla el resalte a quién guardó. El
  desvanecido es una animación CSS; con `prefers-reduced-motion`, el resalte se quita sin animación.
- Estado vacío con `EmptyState`: texto de móvil o de escritorio según `useMediaQuery`, y en móvil la flecha decorativa
  (`aria-hidden`) hacia «Añadir».

### 5. Formulario fijo de escritorio (`InlineEntryForm`)

- Otra presentación sobre `useEntryCapture`: título «Nueva entrada», pista (prop `hint`, aquí «Se guarda en esta
  clase») que se sustituye por «Guardada. Ya puedes apuntar la siguiente.» tras guardar, «Lo que dije» y «Cómo se dice»
  en dos columnas que se apilan si no caben, «Añadir explicación» a la izquierda y «Guardar» con `<kbd>Enter</kbd>` a
  la derecha. Teclado, validación, avisos de error, reintento y borrador, los de #9. «Añadir explicación y etiquetas»
  del diseño queda en «Añadir explicación» hasta #45.
- `EntryPhraseFields` extrae de `EntryForm` los dos campos y la explicación plegable, para que los dos formularios
  compartan atributos (`lang="en"`, sin autocorrección, `enterKeyHint`) y teclado.
- `useEntryCapture` gana dos opciones, sin cambiar su comportamiento por defecto:
  - `draftSlot`: el formulario fijo usa `class-session`, y su borrador va a `lessoner.entries.unsavedDraft.class-session`.
    Si compartiera el de la hoja, lo escrito en uno aparecería en el otro;
  - `savedMessage(entry)`: el texto del aviso de guardado.

### 6. Hoja global con una clase en curso

- `AddEntryButton` y `NewEntrySheet` ganan `destination?: EntryDestination` (`{ title: string }`) y
  `onSaved?(entry)`. Con `destination`, `ClassDestination` pinta arriba el campo «Clase» fijo: icono de clase sobre
  marcador amarillo, «Clase», el nombre, el distintivo «En curso» y el icono `lock` con `aria-label` «No se puede
  cambiar mientras la clase esté en curso», y debajo la nota «Mientras la clase esté en curso, lo que apuntes se guarda
  en ella.». Sustituye a la línea «Se guarda en…» de #17, como decidió #76.
- El aviso de guardado depende de la respuesta, no de la caché: con `entry.classSessionId`, «Guardada en la clase. Ya
  puedes apuntar la siguiente.»; sin él, el de #9.
- `src/app/layout/EntryAction.tsx` compone las dos features: lee `useActiveClassSession`, pasa
  `destination = { title: displayTitle(session) }` si hay clase y `onSaved = useRecordSavedEntry()`. `router.tsx` lo
  pone en `primaryAction` en lugar de `<AddEntryButton />`.
- #75 sustituirá `ClassDestination` por el campo con selector cuando no haya clase en curso.

### 7. Indicador

`ActiveClassBanner` (de #5) añade bajo «Clase en curso · HH:MM» la línea «N errores · N mejoras» con
`useClassSessionEntries(session.id)`: hueco reservado mientras carga y sin línea si falla. En la tarjeta de escritorio,
lo mismo.

### 8. Contrato, mocks y tests

- `npm run api:sync` contra la rama de reinalx/mic-lessoner#18 (su primer commit es la spec).
- `classSessionHandlers` gana `entries(id, data)`, `entriesUnavailable(id)` y una factoría de `ClassSessionEntries`;
  `entriesHandlers.registered` acepta `classSessionId` y los mocks de `Entry` de #9 añaden `classSessionId: null`
  (el tipo generado lo exige).
- `shared/test`: el `matchMedia` de prueba evalúa `min-width`/`max-width` contra un ancho (por defecto 390 px) y sigue
  respondiendo `true` a `prefers-reduced-motion`; `setViewport('mobile' | 'desktop')` lo cambia por test.
- Tiempo controlado con `vi.useFakeTimers({ toFake: ['Date'] })` o `useNow` desde el test, como #5.

## Risks / Trade-offs

- [Tres PRs de base sin mergear] #5, #9 y #11 → Se apila sobre una rama que las tenga (p. ej. #9 → #11 y #5 encima, o
  la que esté arriba del stack cuando se empiece); si ya están en `main`, sale de ahí. El contrato sale de la rama de
  reinalx/mic-lessoner#18 y, mientras no esté, se trabaja contra MSW.
- [Redirección al finalizar] Cuando #7 finalice la clase, `useActiveClassSession` pasará a `null` y esta pantalla
  redirigiría a «Clases». → #7 tiene que navegar al resumen antes de vaciar la clase en curso de la caché (o
  sustituirla con la clase finalizada). Queda anotado para reinalx/spa-lessoner#7.
- [Dos peticiones por pantalla y una más en el indicador] La clase en curso y sus entradas son consultas separadas, y
  el indicador pide las entradas en todas las pantallas para los contadores. → Son ligeras (decenas de entradas) y
  comparten caché con la pantalla.
- [`setQueryData` y refresco a la vez] La entrada insertada y la respuesta del refresco podrían llegar en cualquier
  orden. → `withSavedEntry` no duplica ids y el refresco trae la entrada, porque el servidor ya la guardó.
- [Resalte de entradas de otro dispositivo] También se resaltan al llegar con un refresco. → Es lo esperable: son
  nuevas para quien mira.
- [El marcador de la corrección es aproximado] Prefijo y sufijo comunes pueden resaltar algo más de lo justo («am 30
  years old» en «I am 30 years old.»). → Es legible y estable; se ajustará si el diseño pide otra regla.
- [Sin tipo hasta #10] Todo se ve como «Error» y «0 mejoras». → Es lo correcto mientras no exista el tipo;
  `entryKind` y `withSavedEntry` lo cambian en un solo sitio.
- [Sin clase en curso en `/clases/en-curso`] El diseño no lo cubre. → Se sustituye la ruta por «Clases», sin dejarla en
  el historial: es adonde lleva «Volver» cuando no hay pantalla anterior.
