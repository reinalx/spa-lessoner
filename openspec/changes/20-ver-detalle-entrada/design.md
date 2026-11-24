## Context

- reinalx/spa-lessoner#17 (`17-ver-entradas-tabla`, propuesta pendiente de aprobar) deja: `EntriesPage` con
  `useEntryList(criteria)` (páginas de 20, `flattenEntryPages`), `EntryLogCard`/`EntryLogTable`, `LoadFailure` y
  `EntryLogSkeletons`, `model/entryDates.ts` (`dayLabel`: «Hoy», «Ayer», «Vie 3 oct»), `ENTRY_DETAIL_PATH =
  '/entradas/:id'` con `entryDetailPath(id)`, y la ruta índice de «Registros» con el hijo `entradas/:id` (un `<Outlet/>`
  vacío que este change sustituye). El clic en fila o tarjeta navega allí sin desmontar el listado.
- `features/entries` ya tiene: `Entry`, `editEntry` (`PATCH`), `useEntryEditor` (borrador, validación local con
  `draftErrors`, petición solo con lo cambiado `toEditRequest`, `saveFailure` y la invalidación
  `invalidateDependentQueries(queryClient, 'entries')` que refresca listado, clase, pendientes y métricas),
  `EntryPhraseFields`, `ExplanationField` («Explicación» + «(opcional)»), `entryKind` (todo «error» hasta
  reinalx/spa-lessoner#10), `EntryKindBadge`, `CorrectedPhrase` + `markCorrection`, `formatEntryTime`, `sameContent` y
  `draftFromEntry`. `features/tags` exporta `TagPicker` (chips `ChipToggle` con `aria-pressed`). `shared/ui` tiene
  `Dialog` (alertdialog modal), `Sheet` (sin gesto de deslizar y con cabecera fija de título), `Skeleton`, `Button`,
  `useMediaQuery(DESKTOP_QUERY)` y los tokens `--color-marker-soft` (#FFF6CC), `--color-success-bg` (#E7F5EC),
  `--color-error-bg` (#FDEEE6), `--color-pending-bg` (#FCEFC7), `--color-improvement-bg`, `--color-danger` (#B91C1C) y
  `--color-ink-muted` (#3A3F4A).
- `features/class-sessions` exporta `displayTitle` («Clase del vie 21 nov» sin título), `classSessionPath(id)` y
  `ACTIVE_CLASS_SESSION_PATH`, e importa de `entries`; por eso `entries` recibe lo de clases como hueco desde el router
  (`classSessionFieldSlot`), y aquí se repite el patrón.
- Contrato de reinalx/mic-lessoner#63 (`63-ver-detalle-entrada`, design §1):

  | Operación | Respuesta |
  |---|---|
  | `GET /api/entries/{id}` (`getEntry`) | `200` `EntryDetail { entry: Entry, classSession: ClassSession \| null }` · `400` `VALIDATION_ERROR` (`field` `id`) · `401` · `404` `ENTRY_NOT_FOUND` |
  | `PATCH /api/entries/{id}` (`editEntry`, #37, sin cambios) | `200` `Entry` · `400` · `401` · `403` · `404` `ENTRY_NOT_FOUND` / `TAG_NOT_FOUND` · `409` |

- Diseño: mesas `H61-*` de la página «#61 Detalle de una entrada»; se citan por nombre y estado.

## Goals / Non-Goals

**Goals:**
- Trasladar las mesas `H61-*` sin añadir ni quitar nada: textos, orden, medidas, colores, atajos y estados.
- Reutilizar la lógica de edición de #12 (`useEntryEditor`) para que validar, guardar e invalidar sea idéntico en la
  hoja del menú ⋮ y en el detalle.
- Dejar la PR 1 entregable sin #29 ni #41, y que la PR 2 solo añada sus dos piezas.

**Non-Goals:**
- Cambiar la hoja «Editar entrada» de #12, el listado de #17 más allá de la fila seleccionada y el contexto del
  `Outlet`, o el `Sheet` compartido.

## Decisions

### 1. Datos: `getEntry` y `useEntryDetail`

- `api/entriesApi.ts`: `getEntry(id)` con `apiClient.GET('/entries/{id}')` y el tipo `EntryDetail`.
- `model/entriesQueryKeys.ts`: `detail(id) = [...entriesQueryKeys.all, 'detail', id]`. Cuelga de `['entries']`, así
  que las invalidaciones que ya hacen el alta, la edición y (con #41) el borrado lo vuelven a pedir.
- `hooks/useEntryDetail(id)`: `useQuery` con `staleTime: 30_000` y `placeholderData` sacado de las páginas del
  listado en caché (`getQueriesData([...entriesQueryKeys.all, 'list'])`) como `{ entry, classSession: undefined }`. Así
  el detalle abierto desde «Registros» se pinta al momento y solo la tarjeta «Clase» espera a la respuesta
  (`classSession === undefined` → línea esqueleto).
- `404` (`ApiError.code === 'ENTRY_NOT_FOUND'`) al cargar o al refrescar → se cierra el detalle con `navigate` a la
  lista (`replace`), sin aviso: cubre el enlace a una entrada que no existe y la entrada eliminada desde otro sitio
  mientras está abierta. Otro error sin datos → estado de error (§9).
- Tras guardar, `setQueryData(detail(id), { ...actual, entry: saved })` antes de la invalidación, para volver a lectura
  sin parpadeo.

### 2. Ruta, lista visible y fila seleccionada

- `router.tsx`: el hijo `entradas/:id` de «Registros» pasa a `<EntryDetailRoute renderClass={entryClassSlot} />`.
- `EntriesPage` (de #17) pasa al `Outlet` el contexto `EntryListContext { entries, hasNextPage, fetchNextPage }` de su
  `useEntryList`; `EntryDetailRoute` lo lee con `useOutletContext`. La navegación ‹ › usa la misma lista que se pinta,
  así que hereda los criterios de #55 y #58 sin cambios.
- `model/entryNeighbours.ts`: `neighbours(entries, id) → { previous?: id, next?: id, isLast }`. Si la entrada no está
  en la lista cargada (enlace directo antes de que llegue), ‹ y › quedan desactivados.
- › en la última cargada con `hasNextPage`: `await fetchNextPage()` y navega a la primera de la tanda nueva; mientras
  carga, el botón queda desactivado.
- Toda navegación entre entradas desde el detalle (‹ ›, ← →, y el clic en otra fila con el detalle abierto) usa
  `navigate(entryDetailPath(id), { replace: true })`: atrás cierra el detalle en vez de recorrer entradas. Cerrar
  (✕, `Esc`, deslizar) es `navigate` a la lista con la misma `search` (los filtros de #55 vivirán en la URL).
- `EntryLogTable` gana `selectedId?: string` → la fila lleva fondo `var(--color-marker-soft)` (#FFF6CC, prop
  `seleccionada` de `H52-Tabla-escritorio`), por encima del gris de menú abierto. `EntriesPage` lo saca de
  `useMatch(ENTRY_DETAIL_PATH)`.

### 3. Contenedores: hoja móvil y panel de escritorio

`EntryDetailRoute` elige con `useMediaQuery(DESKTOP_QUERY)` y comparte el contenido (§4 y §5).

- **`EntryDetailSheet`** (`H61-Detalle-movil`): `<dialog>` con `showModal()` (foco atrapado y fondo inerte); velo
  `--color-scrim`; hoja `position: fixed; inset: 48px 0 0 0`, fondo blanco, radio `20px 20px 0 0`, sombra
  `0 -8px 32px rgba(22,24,29,.18)`, columna; asa de 40×5, radio 999, `#C9CDD5`, `margin-top: 10px`, `aria-hidden`.
  `aria-label` «Detalle de la entrada» o «Editar entrada». No se reutiliza `Sheet` porque su cabecera es un título fijo
  y no tiene gesto; se copian su manejo de `cancel` y del clic en el velo (que cierra igual que ✕).
- **`useSwipeToClose`** (`shared/ui`): `pointerdown` en el asa y la cabecera, sigue el dedo con `translateY` (sin subir
  de 0), y al soltar cierra si se ha bajado más de 96 px o un cuarto de la altura, o con velocidad > 0,5 px/ms; si no,
  vuelve con 200 ms. Con `prefers-reduced-motion`, sin animación de vuelta. Cerrar pasa por la misma petición que ✕
  (§6), así que con cambios abre el diálogo y la hoja vuelve a su sitio.
- **`EntryDetailPanel`** (`H61-Panel-escritorio`): `<aside role="dialog" aria-modal="false">` con el mismo
  `aria-label`, `position: fixed; top: 0; right: 0; bottom: 0; width: 440px; max-width: 100%`, fondo blanco, sombra
  `-1px 0 0 #E2E4E9, -16px 0 40px rgba(22,24,29,.12)`, `z-index` por encima del layout; sin velo, así que la tabla sigue
  recibiendo clics. Al abrir, el foco va al panel (`tabIndex={-1}`); al cerrar, vuelve al enlace de la fila.

### 4. Lectura (`EntryDetailView`)

- **Cabecera** (móvil `padding: 8px 12px 8px 20px`; escritorio `16px 12px 12px 24px` con línea inferior
  `0 1px 0 #E2E4E9`): a la izquierda, `gap: 10px`, `EntryKindBadge` (alto 28, `padding: 0 10px`, radio 8, 13/700) y la
  fecha `${dayLabel(occurredAt)} · ${formatEntryTime(occurredAt)}` (14 px, `--color-ink-soft`, sin cortes); a la
  derecha, `gap: 2px`, los botones de icono (móvil 44×44, radio 12, icono 22; escritorio 40×40, radio 10, icono 20):
  ‹ `aria-label` «Entrada anterior», › «Entrada siguiente», ✕ «Cerrar»; en escritorio `aria-label` y `title`
  «Entrada anterior (←)», «Entrada siguiente (→)» y «Cerrar (Esc)». Desactivados con `disabled` (no se ocultan).
- **Cuerpo** desplazable (`flex: 1; min-height: 0; overflow-y: auto`; móvil `padding: 8px 20px 24px`, `gap: 20px`;
  escritorio `padding: 20px 24px 24px`, `gap: 22px`). Bloques en columna con `gap: 6px` (etiquetas `8px`) y `h3` de
  13 px, peso 800, `letter-spacing: 0.04em`, mayúsculas por CSS, color `--color-ink`:
  - «Lo que dije»: Literata 18/27; error → `<del>` en `--color-error` (como `EntryLogCard`); mejora → sin tachar en
    `--color-ink-soft`.
  - «Cómo se dice» / «Cómo sonaría más natural» según `entryKind`: `CorrectedPhrase` en Literata 18/27 con la marca
    `--color-marker` (`padding: 0 3px`, radio 3).
  - «Explicación»: 16/24, `--color-ink-muted`, `white-space: pre-wrap`, sin cortar.
  - «Etiquetas»: `TagList` (chips de 28 px, 13/600) con `gap: 6px`.
  - Pendiente (`H61-Pendiente-movil`): en vez de explicación o etiquetas, `<p>` «Sin explicación todavía» / «Sin
    etiquetas todavía» con alto mínimo 28, `padding: 0 10px`, radio 8, fondo `--color-pending-bg`, color `--color-pending`,
    14/700, `align-self: flex-start`.
  - Tarjeta «Clase»: hueco `renderClass({ classSession })` (§8).
- **Pie** (línea superior `0 -1px 0 #E2E4E9`):
  - móvil: columna `gap: 4px`, `padding: 12px 20px 24px`; «Editar entrada» a lo ancho, alto 52, radio 14, fondo
    `--color-ink`, texto blanco 16/700, icono lápiz 20 con `gap: 10px`;
  - escritorio: fila `justify-content: space-between`, `padding: 16px 24px`; «Editar entrada» a la derecha (alto 44,
    `padding: 0 16px 0 18px`, radio 12, 16/700, lápiz 18, `gap: 10px`) con `<kbd>E</kbd>` (mín. 22 px de ancho,
    `padding: 2px 6px`, radio 6, fondo `rgba(255,255,255,.16)`, 12 px). El hueco izquierdo es de «Eliminar» (§10).

### 5. Edición en el sitio (`EntryDetailEditor`)

- Usa `useEntryEditor(entry, …)` (mismo borrador, `toEditRequest`, `saveFailure` e invalidación que la hoja de #12).
  `onSaved` → `setQueryData` (§1), vuelve a lectura y muestra «Cambios guardados» (§7); `onUnchanged` → vuelve a
  lectura sin aviso; `onGone` → `toast.show({ message: 'Esta entrada ya no existe.' })` y cierra, como #12;
  `onInvalid` → foco al campo.
- **Cabecera**: `h2` «Editar entrada» (Bricolage Grotesque 22/700) y ✕ con `aria-label` «Cancelar la edición»
  (escritorio: «Cancelar la edición (Esc)» y `title` «Cancelar (Esc)»), mismas medidas que en lectura.
- **Cuerpo** (`gap: 16px`; móvil `padding: 4px 20px 24px`; escritorio `20px 24px 24px`): el hueco del selector de tipo
  (§10) y `EntryPhraseFields` con `explanationOpen`, `tags={<TagPicker …/>}` y tres ajustes por props nuevas, sin
  cambiar su comportamiento por defecto:
  - `correctedLabel`: «Cómo se dice» o «Cómo sonaría más natural» según el tipo;
  - `submitOnEnter={false}`: en «Cómo se dice» `Enter` no envía el formulario (`preventDefault` y `enterKeyHint`
    `done`); en «Lo que dije» sigue pasando al campo siguiente como hoy;
  - `messages`: «Escribe lo que dijiste» y «Escribe la forma correcta» (en `entryDraft` hoy es «Escribe cómo se dice»,
    que sigue en la hoja de #12).
  Medidas de `H61-Editando-movil`/`H61-Editando-escritorio`: etiquetas 14/600; campos de una línea de alto 52 (móvil)
  o 48 (escritorio), radio 12, borde interior `1.5px #C9CDD5`, Literata 17 o 16; explicación de 6 (móvil, 16/24) o 7
  filas (escritorio, 15/22) con foco `inset 0 0 0 2px #1D4ED8` y anillo `3px rgba(29,78,216,.25)`; «(opcional)» en
  peso 400 y `--color-ink-soft`; error con borde `2px #B91C1C` y mensaje 13/600 rojo (`H61-Vacio-movil`). Si
  `TextField`/`TextArea` ya cumplen estas medidas, no se tocan; si no, se ajustan con una variante `size`.
- Al entrar, foco en la explicación con el cursor al final (como dibujan las mesas).
- **Pie**: móvil, rejilla de dos columnas `gap: 10px`, `padding: 12px 20px 24px`, «Cancelar» (secundario, alto 52,
  radio 14, 16/600) y «Guardar cambios» (oscuro, 16/700); escritorio, a la derecha con `gap: 10px`, alto 44, radio 12,
  «Cancelar» con `<kbd>Esc</kbd>` (fondo `#F4F5F7`, `--color-ink-soft`) y «Guardar cambios» con `<kbd>Ctrl ↵</kbd>`.
  Mientras guarda, «Guardar cambios» lleva el `loading` de `Button` y no se puede pulsar dos veces.

### 6. Cambios sin guardar y descarte

- `dirty = !sameContent(draftFromEntry(entry), editor.draft)` (y, con la PR 2, el tipo).
- Toda salida de la edición pasa por `requestLeave(action)`: sin `dirty` ejecuta la acción; con `dirty` abre el
  diálogo y la guarda como pendiente. Acciones: cancelar (volver a lectura), cerrar y navegar a otra entrada.
- Navegaciones (atrás del navegador, clic en otra fila, enlaces): `useBlocker` de React Router mientras se edita con
  cambios; «Descartar» → `blocker.proceed()`, «Seguir editando» → `blocker.reset()`.
- **Diálogo** (`H61-Descartar-movil`, estado `descartar` de `H61-Panel-escritorio`): título «¿Descartar los
  cambios?» (Bricolage 20/700), texto «Lo que has cambiado en esta entrada no se ha guardado.» (15/22,
  `--color-ink-soft`), botones a la derecha con `gap: 10px`, alto 44, radio 12: «Seguir editando» (secundario) y
  «Descartar» (fondo `--color-danger`, texto blanco). Tarjeta blanca, radio 16, `padding: 22px`, `gap: 14px`, sombra
  `0 16px 40px rgba(22,24,29,.24)`.
  - Móvil: `Dialog` de `shared/ui` (modal, velo de pantalla completa, `padding: 20px`).
  - Escritorio: `alertdialog` dentro del panel (`position: absolute; inset: 0`, velo `--color-scrim`,
    `padding: 24px`) con foco atrapado en sus dos botones, porque el diseño solo vela el panel.
  - Foco inicial en «Seguir editando»; `Esc` equivale a «Seguir editando».

### 7. Avisos

- **«Cambios guardados»** (`H61-Guardado-movil`, estado `guardado`): `role="status"` dentro de la hoja o el panel,
  `position: absolute`, móvil `left/right: 16px; bottom: 140px`, escritorio `left/right: 24px; bottom: 92px`; alto
  mínimo 52, `padding: 0 16px`, radio 12, fondo `--color-success-bg`, color `--color-success`, 15/600, icono ✓ 18,
  sombra `0 0 0 1px var(--color-success-line), 0 8px 24px rgba(22,24,29,.12)`. Sin «Deshacer». Desaparece a los 5 s (como los avisos de
  `ToastProvider`), al editar o al cambiar de entrada. Se pinta dentro del detalle, no en la región global de avisos,
  porque el diseño lo coloca sobre el pie.
- **«No se han podido guardar los cambios.»** (`H61-ErrorGuardar-movil`): `role="alert"`, móvil `left/right: 16px;
  bottom: 100px`, escritorio `left/right: 24px` sobre el pie; fondo `--color-error-bg`, color `--color-error-ink`, sombra
  `0 0 0 1px var(--color-error-line)`, 15/600, `justify-content: space-between`, y el botón «Reintentar» (alto 44, subrayado, 700) que
  llama a `editor.submit()`. Sustituye a los avisos `offline`/`unexpected` de `EditEntryForm` en el detalle: el texto
  acordado es el mismo para los dos casos. `TAG_NOT_FOUND` sigue con el aviso de etiquetas de `TagPicker` (#15).
  Desaparece al reintentar o al cambiar un campo.

### 8. Tarjeta «Clase» como hueco

- `entries/model/entryClassSlot.ts`: `type EntryClassSlot = (props: { classSession: ClassSession | null | undefined })
  => ReactNode`. `undefined` = aún cargando.
- `class-sessions/components/EntryClassCard.tsx` (exportado como `entryClassSlot`): caja `space-between`,
  `gap: 12px`, `padding: 12px 14px`, radio 12, fondo `--color-paper` (#F4F5F7); a la izquierda, «Clase» (13/800,
  mayúsculas, `letter-spacing: 0.04em`) y debajo `displayTitle(session)` (15/600) o «Sin clase»; a la derecha, solo con
  clase, el enlace «Ir a la clase» + chevron 18 (alto mínimo 44, `padding: 0 4px`, color `--color-improvement`, 15/700, sin
  subrayado) a `classSessionPath(id)` o, si `endedAt === null`, a `ACTIVE_CLASS_SESSION_PATH`. Cargando: una línea
  `Skeleton` de 140×18 en lugar del nombre.

### 9. Carga y error

- Con `placeholderData` (abierto desde la lista) no hay estado de carga visible salvo la tarjeta «Clase».
- Sin datos (enlace directo o recarga): la hoja o el panel con su cabecera (solo ✕ activo) y bloques `Skeleton` con la
  forma de la lectura (distintivo 56×28 y fecha 80×14; por bloque, título 90×13 y una o dos líneas al 90 % y 70 %), y
  `role="status"` oculto «Cargando la entrada…». No hay mesa para este estado: se resuelve con el mismo patrón de
  esqueletos de #17.
- Error sin datos: `LoadFailure` (variante bloque, de #17) dentro del cuerpo con «No se ha podido cargar la entrada» y
  «Reintentar» (`refetch`); la cabecera solo con ✕.

### 10. Piezas de #29 y #41 (PR 2)

- **Selector de tipo** (`H61-Editando-movil`, `H61-Panel-escritorio` estado `editando`): `role="radiogroup"`
  `aria-label="Tipo de entrada"`, rejilla de dos columnas, `gap: 4px`, `padding: 4px`, fondo `#F4F5F7`, radio 14
  (móvil) o 12 (escritorio); opciones `role="radio"` «Error» (punto 8 px `#C2410C`) y «Mejora» (punto `#1D4ED8`),
  alto 44/40, radio 10/9, 15/14 px peso 700; la marcada, fondo blanco, sombra `0 1px 2px rgba(22,24,29,.12), 0 0 0 1px
  #E2E4E9` y texto del color del tipo; la otra, transparente y `--color-ink-soft`. Reutiliza el selector y el campo
  `type` que aporte reinalx/spa-lessoner#10 (y `entryKind` pasará a leer `entry.type`, con lo que la lectura, la
  etiqueta del campo y el distintivo ya funcionan sin más cambios). El tipo entra en `dirty` y en la petición.
- **Eliminar** (`H61-Detalle-movil`, `H61-Panel-escritorio`): móvil, «Eliminar entrada» bajo «Editar entrada»
  (alto 44, transparente, `--color-danger`, 15/700, papelera 18, `gap: 8px`); escritorio, «Eliminar» a la izquierda del
  pie (alto 44, `padding: 0 8px`, mismos colores). Llama a la acción de eliminar con «Entrada eliminada · Deshacer» que
  aporte reinalx/spa-lessoner#14 y cierra el detalle.
- Si al empezar esta issue reinalx/spa-lessoner#10 o #14 ya están en `main`, su pieza entra en esta misma PR 2; si no,
  la PR 2 espera (o, si el usuario lo prefiere, esa issue añade su pieza al detalle con estas medidas).

### 11. Atajos de teclado (`hooks/useEntryDetailKeys`)

Un único `keydown` en `document` mientras el detalle está abierto, que ignora eventos con `defaultPrevented`, con
`isComposing`, o mientras hay un `Menu`, `Popover` o diálogo abierto encima:
- Lectura: `Esc` cierra; en escritorio, `E` (sin modificadores) edita y `←`/`→` navegan, salvo si el foco está en un
  campo de texto.
- Edición: `Esc` = Cancelar (§6); `Ctrl+Enter` = Guardar cambios desde cualquier campo. Ninguno más.
- Diálogo de descarte abierto: solo `Esc` = «Seguir editando».
- No choca con la `N` de «Añadir» (#11), que ya ignora los eventos con el foco en campos.

### 12. PRs

1. PR 1, sobre `17-ver-entradas-tabla`: contrato y MSW, `useEntryDetail`, contenedores, lectura, navegación, edición
   sin tipo, descarte, avisos, carga, error y atajos.
2. PR 2, encima: selector de tipo y eliminar (§10), con `Closes #20`.

## Risks / Trade-offs

- [#17 aún no está aprobada ni implementada] → la PR 1 va apilada sobre su rama; si su revisión cambia
  `EntriesPage`/`EntryLogTable`, se rebasa con `--onto` y se ajusta el contexto del `Outlet`.
- [#29 y #41 sin especificar] → la PR 2 queda esperando su contrato; la PR 1 es usable sin ellas (como el menú ⋮ de
  #17) y el diseño completo llega con la PR 2. Se recomienda especificar #29 y #41 antes de arrancar la PR 2.
- [`useBlocker` intercepta también enlaces externos al detalle, como «Ir a la clase»] → es lo deseado: no se pierde lo
  escrito sin preguntar.
- [El gesto de deslizar compite con el desplazamiento del contenido] → solo se arranca desde el asa y la cabecera, no
  desde el cuerpo.
- [Estado de carga sin mesa] → se usa el patrón de esqueletos de #17; si se prefiere otro, es un cambio local de §9.
- [El panel tapa las columnas de la derecha de la tabla] → es lo que dibuja `H61-Panel-escritorio` (panel encima, sin
  velo); la tabla sigue desplazándose por debajo.
