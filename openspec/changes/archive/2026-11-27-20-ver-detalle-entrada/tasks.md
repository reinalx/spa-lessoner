## 1. Contrato y mocks (PR 1, apilada sobre `17-ver-entradas-tabla`)

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#63 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que existe `paths['/entries/{id}']['get']` y
  `EntryDetail { entry: Entry; classSession: ClassSession | null }`, como en la tabla de design.md (Context). Hasta que
  exista la rama, trabajar con MSW.
- [ ] 1.2 Handlers de MSW en `entriesHandlers`: `detail(entry, classSession)`, `detailNotFound`, `detailUnavailable`, y
  una factoría de `EntryDetail`. Verificar que `npm test` sigue en verde.

## 2. Datos y modelo (PR 1)

- [ ] 2.1 `getEntry`, `entriesQueryKeys.detail` y `useEntryDetail` con `placeholderData` del listado y cierre en `404`
  (design.md §1). Verificar con tests de hooks contra MSW: abierta desde una página del listado en caché pinta la
  entrada sin esperar y `classSession` es `undefined` hasta la respuesta; `ENTRY_NOT_FOUND` avisa para cerrar; se vuelve
  a pedir tras `invalidateDependentQueries(queryClient, 'entries')`.
- [ ] 2.2 `model/entryNeighbours.ts` (design.md §2). Verificar con tests unitarios: anterior y siguiente; primera sin
  anterior; última con y sin páginas por cargar; entrada que no está en la lista.

## 3. Contenedores (PR 1)

- [ ] 3.1 `useSwipeToClose` en `shared/ui` (design.md §3). Verificar con Testing Library simulando punteros: pasado el
  umbral pide cerrar; antes, vuelve a 0; no se arranca desde el cuerpo; sin animación con movimiento reducido.
- [ ] 3.2 `EntryDetailSheet` (mesa `H61-Detalle-movil`) y `EntryDetailPanel` (mesa `H61-Panel-escritorio`), con
  `EntryDetailRoute` eligiendo por `DESKTOP_QUERY` (design.md §3). Verificar con Testing Library: diálogo modal
  «Detalle de la entrada» con velo y asa en móvil; `aside` `role="dialog"` no modal de 440 px en escritorio, con la
  tabla aún clicable; clic en el velo y ✕ cierran; el foco vuelve a la fila al cerrar.

## 4. Lectura y tarjeta «Clase» (PR 1)

- [ ] 4.1 `EntryDetailView` (mesas `H61-Detalle-movil` y `H61-Panel-escritorio`, estado `lectura`; `H61-Pendiente-movil`)
  (design.md §4). Verificar con Testing Library los escenarios de «Lectura del detalle» y «Entrada pendiente en el
  detalle»: orden de cabecera, bloques y pie; «Hoy · 18:20»; títulos «Lo que dije», «Cómo se dice» (y «Cómo sonaría más
  natural» con un tipo mejora simulado en `entryKind`); `del` solo si es error; explicación de diez líneas sin cortar;
  «Sin explicación todavía» y «Sin etiquetas todavía»; `aria-label` y `title` de los botones en móvil y escritorio;
  `<kbd>E</kbd>` solo en escritorio.
- [ ] 4.2 `EntryClassCard` como `entryClassSlot` en `class-sessions` y su paso por el router (design.md §8). Verificar
  con Testing Library: «Clase del vie 21 nov» para una clase sin título; título propio si lo tiene; «Ir a la clase» a
  `/clases/<id>` para una pasada y a `/clases/en-curso` para la clase en curso; «Sin clase» sin enlace; esqueleto con
  `undefined`.

## 5. Navegación y ruta (PR 1)

- [ ] 5.1 Contexto del `Outlet` en `EntriesPage`, `selectedId` en `EntryLogTable` y ruta `entradas/:id` con
  `EntryDetailRoute` (design.md §2). Verificar con tests del router + MSW los escenarios de «Abrir el detalle de una
  entrada» y «Navegar entre entradas»: fila resaltada con `--color-marker-soft`; otra fila cambia el panel; ‹ › y ← →
  siguen la lista visible; extremos desactivados; › en la última cargada pide la tanda siguiente; atrás tras navegar
  cierra el detalle; cerrar conserva las entradas cargadas.

## 6. Edición en el sitio, descarte y avisos (PR 1)

- [ ] 6.1 Props `correctedLabel`, `submitOnEnter` y `messages` en `EntryPhraseFields` sin cambiar su comportamiento
  por defecto (design.md §5). Verificar que los tests existentes de la hoja de #12 y del alta siguen en verde y que
  hay tests nuevos para cada prop.
- [ ] 6.2 `EntryDetailEditor` sobre `useEntryEditor` (mesas `H61-Editando-movil`, `H61-Editando-escritorio`,
  `H61-Vacio-movil`) (design.md §5). Verificar con Testing Library + MSW los escenarios de «Editar en el sitio» y
  «Campos obligatorios al editar en el detalle»: campos y pie en orden, sin campo de clase; foco en la explicación;
  petición `PATCH` solo con lo cambiado; vuelta a lectura con la entrada guardada; la tarjeta de «Registros» deja de
  mostrar «Pendiente»; guardar sin cambios no hace petición; `Enter` no guarda; «Escribe la forma correcta» y «Escribe
  lo que dijiste» sin petición.
- [ ] 6.3 Descarte con `requestLeave` y `useBlocker` (mesas `H61-Descartar-movil` y `H61-Panel-escritorio` estado
  `descartar`) (design.md §6). Verificar con Testing Library los escenarios de «Cambios sin guardar» desde «Cancelar», ✕,
  `Esc`, deslizar, atrás, ‹ › y otra fila; «Seguir editando» conserva lo escrito; «Descartar» completa la acción; sin
  cambios no pregunta; en escritorio el diálogo queda dentro del panel.
- [ ] 6.4 Avisos «Cambios guardados» y «No se han podido guardar los cambios.» (mesas `H61-Guardado-movil`,
  `H61-Panel-escritorio` estado `guardado`, `H61-ErrorGuardar-movil`) (design.md §7). Verificar con Testing Library +
  MSW los escenarios de «Fallo al guardar desde el detalle»: `role="status"` y `role="alert"`, «Reintentar» vuelve a
  guardar, el aviso verde desaparece a los 5 s, `ENTRY_NOT_FOUND` al guardar cierra con «Esta entrada ya no existe.».

## 7. Atajos, carga y error (PR 1)

- [ ] 7.1 `useEntryDetailKeys` (design.md §11). Verificar con Testing Library: `Esc` cierra en lectura y cancela en
  edición; `E`, `←` y `→` solo en escritorio, en lectura y fuera de campos; `Ctrl+Enter` guarda desde la explicación;
  nada responde con un menú o el diálogo abiertos (salvo `Esc` = «Seguir editando»).
- [ ] 7.2 Estados de carga y error (design.md §9). Verificar con Testing Library + MSW los escenarios de «Carga del
  detalle»: esqueletos y «Cargando la entrada…» al abrir `/entradas/<id>` sin caché; «No se ha podido cargar la entrada»
  con «Reintentar»; `404` cierra y deja la URL en `/`.

## 8. Tipo y eliminar (PR 2, con reinalx/spa-lessoner#10 y #14)

- [ ] 8.1 Selector «Tipo de entrada» en la edición del detalle con el tipo de reinalx/spa-lessoner#10 (design.md §10;
  mesas `H61-Editando-movil` y `H61-Editando-escritorio`). Verificar con Testing Library el escenario «Pasar a mejora»:
  la etiqueta cambia al elegir, el cambio de tipo cuenta para el descarte y va en el `PATCH`.
- [ ] 8.2 «Eliminar entrada» (móvil) y «Eliminar» (escritorio) en el pie de lectura con la acción de
  reinalx/spa-lessoner#14 (design.md §10; mesas `H61-Detalle-movil` y `H61-Panel-escritorio`). Verificar con Testing
  Library + MSW el escenario «Eliminar»: sin confirmación, el detalle se cierra y aparece «Entrada eliminada» con
  «Deshacer».

## 9. Revisión y cierre

- [ ] 9.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#63, a 390 px y a 1280 px, frente
  a cada mesa: `H61-Detalle-movil` (`lectura`, `editando`, `descartar`, `guardado`, `pendiente`, `vacio`,
  `errorGuardar`), `H61-Editando-movil`, `H61-Descartar-movil`, `H61-Guardado-movil`, `H61-Pendiente-movil`,
  `H61-Vacio-movil`, `H61-ErrorGuardar-movil`, `H61-Panel-escritorio` (`lectura`, `editando`, `descartar`, `guardado`)
  y `H61-Editando-escritorio`: textos literales, títulos en negrita y mayúsculas, medidas, colores, panel de 440 px sin
  velo, fila resaltada, atajos `E`, `Esc`, `Ctrl+Enter` y `←`/`→`, el gesto de deslizar y sin desplazamiento horizontal.
- [ ] 9.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde en cada PR y checklist de la
  definición de hecho de reinalx/spa-lessoner#20 actualizado en la PR 2.
