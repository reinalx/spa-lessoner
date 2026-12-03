## 1. Contrato y mocks

- [ ] 1.1 `npm run api:sync` con `mic-lessoner` en la rama de reinalx/mic-lessoner#50 y commitear `openapi.yml` y
  `schema.d.ts`. Verificar con `npm run typecheck` que existen `TagOverview`, `TagNameConflictProblem` y las
  operaciones `listDeletedTags`, `createTag`, `renameTag` y `deleteTag` (design.md, tabla del contrato).
- [ ] 1.2 `tagsApi.ts`, `model/tag.ts` (`TagOverview`) y `tagsHandlers` con `entryCount` y los handlers nuevos
  (design.md §1 y §5). Verificar con `npm test` que los tests existentes de etiquetas, entradas y clases siguen en
  verde.

## 2. Modelo y hooks (`features/tags`)

- [ ] 2.1 `model/tagName.ts` (`normalizeTagName`, `foldTagName`, `sameTagName`, `matchesTagSearch`) y
  `formatEntryCount`. Verificar con tests unitarios: «  Inglés   de oficina » → «Inglés de oficina»; «gramática»,
  «GRAMATICA» y «Gramatica» = «Gramática»;
  «colloc» y «gramatica» encuentran «Collocations» y «Gramática»; 0, 1 y 9 entradas.
- [ ] 2.2 `useDeletedTags`, `useCreateTag`, `useRenameTag` y `useDeleteTag` con su invalidación (design.md §1).
  Verificar con tests de hooks sobre MSW: renombrar y eliminar refrescan `['tags']` y las consultas de `entries`;
  crear desde el selector añade al final de la caché sin pedir `GET /api/tags`.

## 3. Crear desde el formulario (H48-Crear-movil, H48-CrearExistente-movil, H48-Creada-movil)

- [ ] 3.1 `NewTagField` en `TagPicker`: chip «+ Nueva etiqueta», campo, hasta 4 coincidencias, «Crear «…»» resaltada,
  Intro, cancelar, error y `409`; selector vacío con solo el chip (design.md §3). Verificar con Testing Library los
  escenarios de «Crear una etiqueta desde el selector» y «Sin etiquetas» de la spec `tags`, y que el orden de los
  demás chips no cambia.
- [ ] 3.2 Prop `entryTags` de `TagPicker` y pasarla desde `EditEntryForm`, `EntryDetailEditor` y completar
  pendientes. Verificar con los escenarios de «Etiquetas eliminadas al editar una entrada» (incluido el cuerpo de
  `PATCH /api/entries/{id}`).
- [ ] 3.3 Test de integración en `src/app`: crear «Inglés de oficina» desde «Nueva entrada», cerrar sin guardar y
  verla en «Etiquetas».

## 4. Pantalla «Etiquetas» (H48-Etiquetas-movil, H48-EtiquetasVacia-movil, H48-EtiquetasCargando-movil, H48-EtiquetasError-movil, H48-Etiquetas-escritorio, H48-EtiquetasVacia-escritorio)

- [ ] 4.1 `TagsPage` con cabecera y «Nueva», resumen, `TagsList`, esqueleto, vacío y error; ruta `/etiquetas` en el
  router y `floatingEntryAction: 'hidden'` en `RouteHandle`/`AppLayout` (design.md §4). Verificar con tests de la
  página los escenarios de «Pantalla «Etiquetas»» y «Carga, error y vacío de la pantalla «Etiquetas»», y que en
  `/etiquetas` a 390 px no está el botón flotante.

## 5. Hoja de etiqueta (H48-Editar-movil, H48-Nueva-movil, H48-NombreEnUso-movil, H48-NombreEliminado-movil, H48-Recuperar-movil, H48-EditarEtiqueta-escritorio, H48-NombreEnUso-escritorio)

- [ ] 5.1 `TagSheet` en modo renombrar: ayuda con el nº de entradas, validación en vivo contra activas y eliminadas,
  `PATCH`, `409`, `404` y error de red. Verificar con los escenarios de «Renombrar una etiqueta» y «Error al guardar
  una etiqueta».
- [ ] 5.2 `TagSheet` en modo nueva: «Crear» / «Recuperar» con el aviso de recuperación y `POST`. Verificar con los
  escenarios de «Crear o recuperar desde la pantalla «Etiquetas»».

## 6. Eliminar (H48-Eliminar-movil, H48-EliminarVacia-movil, H48-Eliminada-movil, H48-ErrorEliminar-movil, H48-EliminarEtiqueta-escritorio)

- [ ] 6.1 `DeleteTagConfirm` y avisos (design.md §4). Verificar con los escenarios de «Eliminar una etiqueta»
  (con y sin entradas, `204`, `404` y `500` con «Reintentar»).
- [ ] 6.2 Test de integración en `src/app` para «Cambios de etiquetas a la vista»: renombrar y ver el chip nuevo en
  «Registros»; eliminar la etiqueta del filtro activo y que el filtro se quite; el detalle sigue mostrándola.

## 7. Cierre

- [ ] 7.1 Comprobar en el navegador a 390 px y en escritorio (lista de 720 px, diálogos centrados) contra las mesas
  citadas, con `npm run dev` y MSW o el backend de #50.
- [ ] 7.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la issue
  actualizado.
