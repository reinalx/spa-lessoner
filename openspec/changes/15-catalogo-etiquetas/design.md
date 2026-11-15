## Context

- `main` ya tiene el sistema visual (#3) y el acceso (`4-acceso-sesion`). En `shared/ui`:
  - `Chip({ label, tagColor })`, de solo lectura, y `ChipToggle({ label, selected, onChange, tagColor })`, un botón con
    `aria-pressed`, alto táctil de 44 px, el color de la etiqueta y una marca cuando está elegido, y blanco con borde
    cuando no;
  - `TAG_COLORS`: los 8 pares fondo/texto de «Fundamentos», en una lista sin nombres que nadie usa todavía;
  - `Skeleton`, `EmptyState`, `Button`, `Badge` (tono `pending`) e `Icon` (`tag`, `check`).
- `src/features/tags/` está vacía; `src/features/README.md` ya le asigna «catálogo, selector y gestión».
- Propuestas aprobadas y aún sin implementar en las que se apoya, sin rehacerlas:
  - `9-registro-rapido` ([#9](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)): `EntryDraft`
    (`originalText`, `correctedText`, `explanation`), `toRequest`, `sameContent` (decide si un reintento reutiliza la
    clave), `draftStorage` (JSON con versión), `saveFailure`, `useEntryCapture`, `EntryForm` y `entriesHandlers`.
  - `11-anadir-y-refrescar` ([#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032)):
    `invalidateDependentQueries(queryClient, 'entries')` tras guardar; refresca lo que declara
    `meta: { dependsOn: ['entries'] }`.
  - `6-entradas-clase-activa` ([#6](https://github.com/reinalx/spa-lessoner/issues/6), se especifica a la vez):
    `EntryCard`, `EntryTable` (su columna «Etiquetas» de momento solo muestra «Pendiente»), `InlineEntryForm` (el
    formulario fijo de escritorio, con «Añadir explicación» hasta #45) y los campos compartidos que extrae de
    `EntryForm`.
  - `12-editar-entrada` ([#12](https://github.com/reinalx/spa-lessoner/issues/12#issuecomment-6168411239)):
    `draftFromEntry`, `toEditRequest` (solo lo que cambia), `missingToComplete` (hoy solo la explicación; «#45 le
    añadirá las etiquetas»), `saveFailure.notFound`, `useEntryEditor`, `EditEntryForm` con «Pendiente: falta…» y
    `EditEntryButton` con «Completar».

  #6 y #12 extraen los campos de `EntryForm` con nombres distintos (`EntryPhraseFields` y `EntryFields`); aquí se
  llaman «los campos compartidos» y el selector se añade junto a ellos, en el componente que exista.

### Diseño

El diseño de la historia ([reinalx/mic-lessoner#46](https://github.com/reinalx/mic-lessoner/issues/46)) aún no existe.
Se toma del [sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD) y de los diseños aprobados:

| Origen | Qué se toma |
|---|---|
| «Fundamentos» ([#7](https://github.com/reinalx/mic-lessoner/issues/7)) | 8 pares fondo/texto AA, ya asignados a Gramática, Tiempos verbales, Preposiciones, Vocabulario, Traducción literal, False friends, Orden de palabras y Pronunciación. |
| «Escritorio · Layout», #17 (`<!-- design: 17 -->`) | Chip de color en la columna «Etiquetas» de la tabla y en la tarjeta de entrada; «Añadir explicación y etiquetas» en el formulario fijo de la clase. |
| `H19-Completar-movil`, #20 (`<!-- design: 20 -->`) | Rótulo «Etiquetas»; chips de selección múltiple, blancos con borde sin elegir y con su color, un anillo de su color y una marca al elegirlos; 6 a la vista y «Más etiquetas» como botón de texto azul; «Etiquetas» debajo de «Explicación». |
| `H19-Resumen-movil`, #20 | «Etiquetas más repetidas»: chip y una barra del color de texto de la etiqueta. Lo construye #19 con `tagColor`. |

Lo que #46 tiene que decidir está en «Open Questions»; los textos nuevos son provisionales.

### Contrato de API (de reinalx/mic-lessoner#47, change `47-catalogo-etiquetas`)

La SPA usa exactamente este contrato y no lo redefine: se sincroniza con `npm run api:sync` desde la rama
`feat/47-catalogo-etiquetas` de `mic-lessoner`.

| Operación | Cambio | Respuestas que trata la SPA |
|---|---|---|
| `GET /api/tags` (`listTags`) | nueva | `200` `Tag[]`, ya ordenadas: las más usadas primero y, a igualdad, alfabético · `401` |
| `POST /api/entries` (`registerEntry`, de #28) | `tagIds?: string[]` | `Entry` con `tags` · `404` `TAG_NOT_FOUND` con `details.tagIds` |
| `PATCH /api/entries/{id}` (`editEntry`, de #37) | `tagIds?: string[] \| null`: ausente o `null` conserva, `[]` quita todas, una lista sustituye | `Entry` con `tags` · `404` `ENTRY_NOT_FOUND` o `TAG_NOT_FOUND` (se distinguen por `code`) |

- `Tag { id, name, color }`; `color` es una clave `TagColor`: `INDIGO`, `GREEN`, `ORANGE`, `PINK`, `SKY`, `PURPLE`,
  `YELLOW`, `TEAL`, `LIME`, `CYAN`, `RED` o `SLATE`. El catálogo inicial lleva una distinta en cada etiqueta.
- `Entry.tags` siempre está (vacía si no tiene), ordenada por nombre. `pending` pasa a ser «sin explicación o sin
  etiquetas»; la SPA lo sigue tomando del servidor.
- El catálogo lo crea el backend; la SPA nunca crea etiquetas en este change.

## Goals / Non-Goals

**Goals:**
- Un único selector (`TagPicker`) y una única forma de pintar etiquetas (`TagList`, `tagColor`) que reutilicen los
  formularios de este change y los de #19, la tabla, el detalle y las métricas.
- Que elegir etiquetas no frene el registro en clase: son toques sobre chips, Intro en «Cómo se dice» sigue guardando
  y, si las etiquetas no cargan, la entrada se guarda igual (queda pendiente).

**Non-Goals:**
- Crear etiquetas desde el formulario (#48), buscar entre etiquetas o elegir el color.

## Decisions

### 1. Feature `tags`

```
src/features/tags/
├── api/tagsApi.ts             # listTags(): Tag[]
├── model/tag.ts               # Tag y TagColorKey, del contrato
├── model/tagColor.ts          # tagColor(key): TagColor, con respaldo neutro
├── model/visibleTags.ts       # visibleTags(tags, selectedIds, expanded, limit)
├── hooks/useTags.ts           # tagsQueryKeys.all = ['tags'], staleTime Infinity, meta dependsOn ['entries']
├── components/TagChip.tsx     # Chip de shared/ui con el color de la etiqueta
├── components/TagList.tsx     # <ul aria-label="Etiquetas"> con un TagChip por etiqueta
├── components/TagPicker.tsx
├── testing/tagsHandlers.ts    # handlers de MSW y el catálogo de ejemplo
└── index.ts                   # TagPicker, TagList, TagChip, tagColor, useTags, tagsQueryKeys, tagsHandlers, tipos
```

- `entries` importa de `@/features/tags` (su `index.ts`); `tags` no importa nada de `entries`.
- `useTags()`: `useQuery` sobre `listTags` con `meta: { dependsOn: ['entries'] }` (la regla de #11) y
  `staleTime: Infinity`. Así solo se vuelve a pedir cuando se invalida, es decir, al guardar o editar una entrada, y el
  orden no salta mientras se eligen etiquetas (ni al volver a la pestaña). Tras guardar, el formulario queda vacío y la
  siguiente entrada ya ve el orden nuevo.

### 2. Colores: la clave del contrato y la paleta de `shared/ui`

- `shared/ui/tagColors.ts`: `TAG_COLORS` pasa de lista a objeto con nombre por tono (`indigo`, `green`, `orange`,
  `pink`, `sky`, `purple`, `yellow`, `teal`, `lime`, `cyan`, `red`, `slate`). Los 8 primeros son los de hoy. Los 4
  nuevos, provisionales hasta #46, son de la misma escala (100/800) y con contraste AA: `lime` `#ecfccb`/`#3f6212`,
  `cyan` `#cffafe`/`#155e75`, `red` `#fee2e2`/`#991b1b` y `slate` `#e2e8f0`/`#334155`. Nadie usa todavía la lista, así
  que el cambio no rompe nada.
- `features/tags/model/tagColor.ts`: un `Record<TagColorKey, TagColor>` (`INDIGO` → `TAG_COLORS.indigo`…). Al ser un
  `Record` del tipo generado, una clave nueva en el contrato rompe `npm run typecheck` hasta que se le dé color. Si en
  tiempo de ejecución llega una clave desconocida (contrato más nuevo que la SPA), `tagColor` devuelve un par neutro
  (`--color-paper` y `--color-ink`) en lugar de fallar.
- Un test calcula el contraste WCAG de los 12 pares y exige al menos 4,5:1, para que ningún ajuste de #46 lo rompa sin
  avisar.
- Las 12 etiquetas del catálogo tienen colores distintos; el reparto es del backend (design.md §2 de
  `47-catalogo-etiquetas`).

### 3. `TagPicker`

`TagPicker({ selectedIds, onChange, labelledBy?, error? })`, sin estado propio salvo «ver todas»:

- Rótulo «Etiquetas» y un `role="group"` con un `ChipToggle` por etiqueta, en el orden del servidor. Elegir o quitar no
  reordena nada.
- `visibleTags(tags, selectedIds, expanded, 6)`: las 6 primeras y, además, las elegidas que no estén entre ellas, para
  que una selección nunca quede oculta (pasa al editar una entrada con una etiqueta poco usada). «Más etiquetas»
  (botón de texto con `aria-expanded`) muestra todas; desaparece cuando ya se ven todas. Al vaciarse el formulario
  tras guardar, vuelve a mostrar solo las primeras.
- Carga: el rótulo y 4 chips de esqueleto. Error: «No se han podido cargar las etiquetas.» y «Reintentar» (vuelve a
  pedirlas); el resto del formulario funciona y se puede guardar sin etiquetas. Vacío: «Aún no tienes etiquetas.» (con
  el catálogo inicial no debería pasar; #48 añadirá ahí «Crear etiqueta»).
- `error` (opcional) muestra un mensaje bajo los chips con `role="alert"`; lo usa el caso de la etiqueta que ya no
  existe (§6).
- Teclado: cada chip es un botón (Tab y Espacio o Intro). Intro en «Cómo se dice» sigue guardando, como en #9.

### 4. Registrar con etiquetas (`useEntryCapture`, `EntryForm`, `InlineEntryForm`)

- `EntryDraft` gana `tagIds: string[]` (`[]` en `emptyDraft`).
- `toRequest` añade `tagIds` solo si hay alguna: el cuerpo de una entrada sin etiquetas sigue siendo el de #9.
- `sameContent` compara también las etiquetas como conjunto (sin importar el orden): cambiar las etiquetas tras un
  fallo usa una clave nueva, igual que cambiar el texto, y el backend no responde `409` por nuestra culpa.
- `draftStorage` guarda `tagIds`; un borrador guardado antes de este change (sin `tagIds`) se lee como sin etiquetas.
- `EntryForm` (hoja «Nueva entrada»): `TagPicker` debajo de la explicación (o de «Añadir explicación»), como en
  `H19-Completar-movil`. Tras guardar, la selección se vacía con el resto.
- `InlineEntryForm` (#6): «Añadir explicación» pasa a «Añadir explicación y etiquetas», como en el diseño de #17, y
  despliega los dos. Si se guarda con el pliegue cerrado, la entrada va sin etiquetas.

### 5. Editar con etiquetas (`useEntryEditor`, `EditEntryForm`)

- `draftFromEntry` toma `entry.tags.map(t => t.id)`. `toEditRequest` añade `tagIds` (la lista completa) solo si el
  conjunto cambia; `[]` si se quitan todas. Mismas etiquetas, aunque sea en otro orden: no se envía.
- `missingToComplete(draft)` devuelve también `'tags'` si no hay ninguna. El aviso de `EditEntryForm`: «Pendiente:
  falta la explicación», «Pendiente: faltan las etiquetas» o «Pendiente: falta la explicación y las etiquetas» (el
  texto de la tarjeta pendiente del sistema base). Se actualiza al escribir y al elegir.
- `TagPicker` siempre visible al editar, debajo de la explicación.
- «Completar» lleva el foco a lo primero que falte: la explicación (desplegada) o, si ya la tiene, el primer chip del
  selector.
- Como en #12, que la entrada quede completa lo dice el `pending` del servidor; `missingToComplete` solo explica qué
  falta.

### 6. Etiqueta que ya no existe (`404 TAG_NOT_FOUND`)

Con #48 una etiqueta se podrá borrar desde otro dispositivo mientras el formulario está abierto.

- `saveFailure` gana `tagNotFound(tagIds)`, por `code` y no solo por estado: en el `PATCH`, `404` puede ser
  `ENTRY_NOT_FOUND` (el `notFound` de #12, que cierra la hoja) o `TAG_NOT_FOUND`. `details.tagIds` se lee con cuidado
  (lista de cadenas); si no viene, cuenta como vacío.
- Al recibirlo, el formulario quita esas etiquetas de la selección, invalida `tagsQueryKeys.all` para volver a pedir
  el catálogo, conserva todo lo demás y muestra en el selector «Alguna etiqueta ya no existe y se ha quitado. Revisa las
  etiquetas y vuelve a guardar.». No reintenta solo: el usuario revisa y guarda. En el registro, como el contenido
  cambia, el siguiente intento usa una clave nueva.

### 7. Etiquetas en las listas

- `TagList({ tags })`: un `<ul aria-label="Etiquetas">` con un `TagChip` por etiqueta, que se reparte en varias líneas
  si no cabe. Sin etiquetas no pinta nada.
- `EntryCard` (#6): `TagList` al pie de la tarjeta, debajo de la explicación.
- `EntryTable` (#6): la columna «Etiquetas» muestra `TagList` y, si está pendiente, «Pendiente» detrás.
- La tabla (reinalx/spa-lessoner#17), el detalle (reinalx/spa-lessoner#20) y «Completar pendientes» y el resumen de #19
  (reinalx/spa-lessoner#7) usarán `TagList`, `TagPicker` y `tagColor`. En las gráficas, la barra usa el color de texto
  del par, como en `H19-Resumen-movil`.

### 8. Tests y mocks

- `tagsHandlers`, tipados con `schema.d.ts`: `list(tags = CATALOG)` (el catálogo de 12 en orden alfabético, con los
  colores del backend), `listError` (`500`) y `listPending` (no responde, para el esqueleto).
- `entriesHandlers` (de #9, #12 y #6): `registered` y `edited` traducen `tagIds` a etiquetas del catálogo y calculan
  `pending` como el servidor (sin explicación o sin etiquetas); `edited` respeta ausente, `[]` y lista. Nuevos
  `registerTagNotFound(ids)` y `editTagNotFound(ids)`. Todos los `Entry` de ejemplo ganan `tags: []`.
- Tests unitarios: `tagColor` (las 12 claves, respaldo y contraste), `visibleTags`, `toRequest`, `sameContent`,
  `draftStorage` (borrador antiguo), `toEditRequest`, `missingToComplete` y `saveFailure.tagNotFound`.
- Tests de componentes con Testing Library, `user-event` y MSW: `TagPicker` solo y dentro de cada formulario, un test
  por escenario de los specs; `EntryCard` y `EntryTable` con etiquetas.

## Risks / Trade-offs

- [Sin diseño de #46] La colocación del selector, cuántas se ven y los textos se apoyan en `H19-Completar-movil` y en
  el sistema base. → Lo que decida #46 se incorpora antes de implementar o en una `[FE]` posterior; `TagPicker` y el
  modelo no dependen de ello.
- [Cuatro colores provisionales] `lime`, `cyan`, `red` y `slate` no están en el sistema visual. → El test de contraste
  los protege; si #46 los cambia, solo cambian sus valores en `tagColors.ts`.
- [Depende de cuatro changes sin implementar] #9, #11, #6 y #12. → PR apilada sobre la rama de #12. Si al empezar no
  existen #6 o #12, los grupos de tareas 1 a 3 (contrato, `tags`, registro) van en una PR sobre `feat/9-registro-rapido`
  (o la de #11) con `Part of #15`, y los grupos 4 y 5 (edición y listas) en otra encima de #12 con `Closes #15`.
- [El orden cambia tras guardar] Las chips se reordenan para la siguiente entrada. → Es lo que pide la historia, y solo
  pasa con el formulario recién vaciado; mientras se elige, el orden no cambia.
- [Regla de «pendiente» en dos sitios] `missingToComplete` repite en la SPA la regla del servidor. → Solo para decir qué
  falta; el distintivo sale de `pending`. Es el mismo riesgo que ya aceptó #12.
- [Selector sin cargar] Si `GET /api/tags` falla, la entrada se guarda sin etiquetas y queda pendiente. → No se pierde
  el registro en clase, y se completa después.

## Open Questions

Para el diseño de [#46](https://github.com/reinalx/mic-lessoner/issues/46); ninguna cambia el contrato, la lógica ni
los tests de envío:

1. **Colocación**: ¿«Etiquetas» debajo de la explicación, como en `H19-Completar-movil` (propuesto), o justo después de
   «Cómo se dice», más a mano en clase?
2. **Cuántas a la vista**: ¿6 y «Más etiquetas» que despliega el resto en el sitio (propuesto), o una hoja aparte con
   búsqueda cuando haya muchas (#48)?
3. **Paleta**: ¿se aceptan los 4 colores nuevos (`lime`, `cyan`, `red`, `slate`)? `red` está cerca del naranja de los
   errores y el fondo de `slate`, cerca del papel.
4. **Formulario fijo de escritorio**: ¿«Añadir explicación y etiquetas» despliega las dos cosas (propuesto) o las
   etiquetas van siempre a la vista?
5. **Textos**: el aviso de lo que falta, el de la etiqueta que ya no existe, el error de carga y el vacío.
6. **Tarjeta**: ¿las etiquetas al pie de la tarjeta (propuesto) o junto al tipo, arriba? ¿Todas o unas pocas y «+N»?
