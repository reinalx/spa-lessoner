## 1. Contrato y mocks

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync`, con `mic-lessoner` en la rama `feat/47-catalogo-etiquetas`
  de reinalx/mic-lessoner#47, y commitear `openapi.yml` y `schema.d.ts`. Verificar que `schema.d.ts` incluye
  `/tags` con `get`, `Tag`, `TagColor` (las 12 claves), `tagIds` en `RegisterEntryRequest` y `EditEntryRequest`,
  `tags` obligatorio en `Entry` y `TagNotFoundProblem`, y que `npm run typecheck` pasa tras añadir `tags: []` a los
  `Entry` de ejemplo de los handlers existentes.
- [ ] 1.2 `features/tags/testing/tagsHandlers.ts` (`CATALOG`, `list`, `listError`, `listPending`) y lo nuevo de
  `entriesHandlers` (`tagIds` → `tags`, `pending` como el servidor, `registerTagNotFound` y `editTagNotFound`), tipados
  con `schema.d.ts` (design.md §8). Verificar que `npm run typecheck` falla si una respuesta no encaja con el esquema
  (comprobado en local y revertido).

## 2. Feature `tags`

- [ ] 2.1 `TAG_COLORS` con nombre por tono y los 12 pares en `shared/ui/tagColors.ts`, y `tagColor` en
  `features/tags/model/tagColor.ts` (design.md §2). Verificar con tests: cada clave del contrato da su par; una clave
  desconocida da el par neutro; los 12 pares tienen contraste de al menos 4,5:1 y son distintos; los 8 primeros son los
  de antes.
- [ ] 2.2 `listTags` en `api/tagsApi.ts`, `useTags` (`staleTime: Infinity`, `meta: { dependsOn: ['entries'] }`) y
  `visibleTags`. Verificar con tests: `visibleTags` con 12 etiquetas (6), desplegado (12), una elegida en el puesto 11
  (7) y con 4 etiquetas (4, sin «Más etiquetas»); tras `invalidateDependentQueries(queryClient, 'entries')` se vuelve a
  pedir `GET /api/tags`, y no al disparar el evento de foco de la ventana.
- [ ] 2.3 `TagChip`, `TagList` y `TagPicker` (design.md §3 y §7) e `index.ts` de `tags`. Verificar con Testing Library +
  MSW, un test por escenario de `specs/tags/spec.md`: elegir y quitar (`aria-pressed`, color y marca), orden del
  servidor sin reordenar al elegir, 6 a la vista y «Más etiquetas» (`aria-expanded`), elegida fuera de las primeras,
  esqueleto, error con «Reintentar», vacío, y el chip de Preposiciones con su par.

## 3. Registrar con etiquetas (`entries`)

- [ ] 3.1 `EntryDraft.tagIds`, `toRequest`, `sameContent` y `draftStorage` (design.md §4). Verificar con tests:
  `tagIds` solo si hay alguna; las mismas etiquetas en otro orden son el mismo contenido y otras no; un borrador
  guardado sin `tagIds` se lee con `[]`.
- [ ] 3.2 `TagPicker` en `EntryForm` (hoja) y en `InlineEntryForm` (tras «Añadir explicación y etiquetas»), y
  `saveFailure.tagNotFound` en el registro (design.md §4 y §6). Verificar con Testing Library + MSW cada escenario de
  «Etiquetas al registrar una entrada», «Formulario fijo de entrada» y «Etiqueta que ya no existe» (al registrar):
  cuerpo con y sin `tagIds`, selección vacía tras `201`, misma clave al reintentar y clave nueva al cambiar etiquetas,
  borrador recuperado con etiquetas, y `404 TAG_NOT_FOUND`. Los tests de #9 y #6 siguen en verde.

## 4. Editar con etiquetas (`entries`; necesita reinalx/spa-lessoner#12)

- [ ] 4.1 `draftFromEntry`, `toEditRequest`, `missingToComplete` y `saveFailure` por `code` (design.md §5 y §6).
  Verificar con tests: `tagIds` solo si cambia el conjunto, `[]` al quitarlas todas, sin petición con las mismas en
  otro orden; `missingToComplete` con explicación, etiquetas, las dos o ninguna; `404` con `ENTRY_NOT_FOUND` →
  `notFound` y con `TAG_NOT_FOUND` → `tagNotFound(ids)`, también sin `details`.
- [ ] 4.2 `TagPicker` en `EditEntryForm`, el aviso de lo que falta y el foco de «Completar». Verificar con Testing
  Library + MSW cada escenario de «Etiquetas al editar una entrada», «Abrir la edición de una entrada», «Formulario de
  edición» y «Etiqueta que ya no existe» (al editar). Los tests de #12 siguen en verde.

## 5. Etiquetas en las listas (necesita reinalx/spa-lessoner#6)

- [ ] 5.1 `TagList` en `EntryCard` y en la columna «Etiquetas» de `EntryTable` (design.md §7). Verificar con Testing
  Library los escenarios de «Tarjeta de entrada» y «Tabla de entradas», y con una prueba de la pantalla de la clase en
  curso (MSW) que una entrada guardada con «Gramática» aparece en la lista con su chip y que, tras guardar, se vuelve a
  pedir `GET /api/tags`.

## 6. Verificación y cierre

- [ ] 6.1 Revisión visual a 390 px y a 1280 px con `npm run dev` y el backend de la `[BE]` (o los handlers): selector en
  la hoja, en el formulario fijo y en la edición, chips de 44 px de alto táctil, «Más etiquetas», estados de carga y
  error (red desactivada en las herramientas del navegador), tarjetas y tabla con varias etiquetas sin desplazamiento
  horizontal de la página, y que Intro en «Cómo se dice» sigue guardando con el teclado del móvil abierto (emulado).
- [ ] 6.2 Comprobar que nada fuera de `tags` importa sus ficheros internos (`grep -r "features/tags/" src
  --include=*.ts* | grep -v "src/features/tags"` vacío), `npm run lint && npm run typecheck && npm test && npm run
  build` en verde y checklist de la definición de hecho de reinalx/spa-lessoner#15 actualizado.
