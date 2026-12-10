## Context

- `src/features/tags` tiene `listTags`, `useTags` (`['tags']`, `staleTime: Infinity`, `dependsOn: ['entries']`),
  `TagPicker` (chips con `visibleTags`: 6 primeras + elegidas, «Más etiquetas»), `TagChip`/`TagList` neutros (#68) y
  `tagsHandlers` de MSW. `TagPicker` se usa en `EntryForm`, `InlineEntryForm`, `EditEntryForm`, `EntryDetailEditor` y
  en completar pendientes.
- `shared/api/dependentQueries.ts`: `Resource = 'entries'`; `invalidateDependentQueries(queryClient, 'entries')`
  refresca las consultas con clave `entries` o `dependsOn: ['entries']` (etiquetas, clases, resumen).
- `usePruneMissingFilters` ya quita del filtro las etiquetas que no están en `GET /api/tags`.
- `/etiquetas` pinta `PlaceholderPage`. `Sheet` + `useMediaQuery(DESKTOP_QUERY)` dan hoja en móvil y diálogo en
  escritorio (como `EditEntrySheet`); `useToast` admite `action` para «Reintentar».
- Contrato de reinalx/mic-lessoner#50 (change `50-gestionar-etiquetas`, design.md §1):

  | Petición | Respuesta |
  |---|---|
  | `GET /api/tags` | `200` `TagOverview[]` = `{ id, name, color, entryCount }`, sin eliminadas, por uso |
  | `GET /api/tags/deleted` | `200` `TagOverview[]` de las eliminadas, por nombre |
  | `POST /api/tags` `{ name }` | `201` creada / `200` recuperada (`TagOverview`); `400` `VALIDATION_ERROR`; `409` `TAG_NAME_IN_USE` con `details { tagId, name }` |
  | `PATCH /api/tags/{tagId}` `{ name }` | `200` `TagOverview`; `400`; `404` `TAG_NOT_FOUND`; `409` `TAG_NAME_IN_USE` o `TAG_NAME_DELETED` con `details { tagId, name }` |
  | `DELETE /api/tags/{tagId}` | `204` (también si ya estaba eliminada); `404` `TAG_NOT_FOUND` |

  `name`: 1–30 caracteres; el servidor recorta y reduce espacios. Unicidad sin distinguir mayúsculas ni tildes
  («Gramatica» = «Gramática»), también para recuperar al crear y para `TAG_NAME_DELETED` al renombrar. `Entry.tags` sigue siendo `Tag[]` e incluye las eliminadas sin marca.

## Goals / Non-Goals

**Goals:**
- Todo dentro de `features/tags`; `entries` solo pasa a `TagPicker` las etiquetas de la entrada.
- Que crear desde el formulario no reordene los chips (requisito «Orden actualizado tras guardar»).

**Non-Goals:**
- Pintar o leer `color`.
- Cola sin conexión para crear etiquetas: crear necesita red.

## Decisions

### 1. API y hooks (`features/tags`)

- `tagsApi.ts`: `listTags(): TagOverview[]`, `listDeletedTags()`, `createTag(name)` → `{ tag, recovered }`
  (`recovered` = respuesta `200`), `renameTag(id, name)`, `deleteTag(id)` (un `404` `TAG_NOT_FOUND` cuenta como hecho).
  `model/tag.ts` exporta `Tag` y `TagOverview`.
- `useDeletedTags()`: clave `['tags', 'deleted']`, solo la usa la hoja de etiqueta (se pide al abrirla).
- `useCreateTag`, `useRenameTag`, `useDeleteTag` (mutaciones). Después de renombrar, eliminar o crear/recuperar desde
  la pantalla, `invalidateQueries(['tags'])` + `invalidateDependentQueries(queryClient, 'entries')`: refresca
  listados, detalle, clases y resumen, que traen los nombres de las etiquetas. No se añade un recurso `tags` a
  `dependentQueries`: las mismas consultas ya dependen de `entries` y basta con invalidar las dos claves.
- **Crear desde el selector** no invalida `['tags']`: añade la etiqueta devuelta al final de la caché con
  `setQueryData` (si no estaba) y la elige. Así queda «al final de los chips» como pide el diseño y no se mueve nada
  mientras se elige; el orden real llega en el siguiente refresco (tras guardar la entrada). Invalida
  `['tags', 'deleted']` si `recovered`.

### 2. Coincidencias de nombre (`model/tagName.ts`)

`normalizeTagName` (recorta y reduce espacios), `foldTagName` (minúsculas con `toLocaleLowerCase('es')` y sin
marcas diacríticas tras `normalize('NFD')`, como hace el prototipo del diseño), `sameTagName(a, b)` (igualdad de los
nombres plegados) y `matchesTagSearch(name, query)` (contiene, sobre los nombres plegados, para la lista de hasta 4).
Es la regla acordada, la misma que aplica el backend: «gramatica» es «Gramática». La SPA solo la usa para avisar
antes de enviar; quien decide es el servidor (`409` o `200` de recuperación), así que una diferencia de plegado en un
carácter raro solo cambiaría el aviso, no el resultado.

### 3. `TagPicker`

- Nuevo prop `entryTags?: readonly Tag[]` (las de la entrada que se edita). Las que no están en `useTags()` se pintan
  como chips tras los visibles mientras el formulario esté abierto. No entran en la búsqueda.
- `NewTagField` (componente interno): chip «+ Nueva etiqueta» → campo `combobox` + `listbox` (H48-Crear-movil): radio
  12 px, 52 px de alto, botón de cancelar de 44 × 44, opción «Crear «…»» con fondo amarillo claro y `maxLength=30`,
  `enterKeyHint="done"`. Intro: si hay coincidencia exacta, la elige; si no, crea. Mientras se crea, el campo queda
  deshabilitado. Errores: red/`5xx` → «No se ha podido crear la etiqueta.» bajo el campo; `409` → elige
  `details.tagId` (y lo añade a la caché con `details.name` si faltara).
- Vacío: la rama «Aún no tienes etiquetas.» se sustituye por solo «+ Nueva etiqueta».

### 4. Pantalla y hojas

- `pages/TagsPage.tsx` en `features/tags`, exportada desde `index.ts`; el router sustituye el `PlaceholderPage` de
  `etiquetas`. `RouteHandle` gana `floatingEntryAction?: 'hidden'`, que `AppLayout` respeta para no pintar el botón
  flotante en móvil (H48-Etiquetas-movil no lo tiene; en escritorio se mantiene «Nueva entrada» de la cabecera).
- Componentes: `TagsList` (filas de 56 px con nombre, recuento y flecha en móvil / lápiz en escritorio, ancho máximo
  720 px), `TagsListSkeleton` (6 filas), `TagsEmpty`, `TagSheet` (modo `edit` / `new`, H48-Editar-movil y variantes) y
  `DeleteTagConfirm` (`alertdialog`, H48-Eliminar-movil). `formatEntryCount(n)` da «Sin entradas» / «1 entrada» /
  «N entradas».
- Validación en vivo de `TagSheet` contra `useTags()` (otras, excluyendo la propia) y `useDeletedTags()`. Si
  `useDeletedTags` falla, la hoja funciona igual y el servidor responde `409` o `200` al guardar.
- Avisos con `useToast`: «Etiqueta «X» eliminada» (neutro) y «No se ha podido eliminar. La etiqueta sigue ahí.»
  (error, `action` «Reintentar»), «Esta etiqueta ya no existe.».

### 5. MSW (`testing/tagsHandlers.ts`)

`CATALOG` pasa a `TagOverview` (`entryCount: 0`); handlers nuevos `listDeleted`, `create`, `createRecovered`,
`createConflict`, `rename`, `renameConflict(code)`, `renameNotFound`, `remove`, `removeError`, y variantes de error de
red. Sirven también para desarrollar con `npm run dev` antes de que exista el backend.

## Risks / Trade-offs

- [El contrato aún no está en `main` de mic-lessoner] → `npm run api:sync` contra la rama de #50; si cambia, se
  vuelve a sincronizar. Hasta entonces, MSW.
- [Tras crear desde el formulario, el orden de la caché no es el del servidor] → solo hasta el siguiente refresco;
  es lo que pide el diseño.
- [Volver a elegir en el mismo formulario una eliminada que se acaba de quitar] → confirmado con el usuario: se
  permite mientras no se guarde, porque la entrada aún la tiene en el servidor y el backend lo acepta; una vez guardada
  sin ella, ya no se ofrece.
- [Textos sin mesa] «No se ha podido crear la etiqueta.», «No se ha podido guardar la etiqueta.» y «Esta etiqueta ya no
  existe.» no están en el diseño; siguen el tono de los mensajes existentes.
