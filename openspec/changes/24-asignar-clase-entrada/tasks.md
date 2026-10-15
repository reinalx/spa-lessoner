## 1. Contrato, mocks y piezas compartidas

- [x] 1.1 `npm run api:sync` contra la rama de reinalx/mic-lessoner#77 y commitear `openapi.yml` y `schema.d.ts`.
  Verificar con `npm run typecheck` que `RegisterEntryRequest` y `EditEntryRequest` tienen
  `classSession?: { id: string | null }` y que coinciden con la tabla de design.md (Context).
- [x] 1.2 Handlers de MSW (design.md §8): `registered` y `edited` aplican la clase; `registerClassInProgress`,
  `editClassInProgress`, `registerClassNotFound` y `editClassNotFound`. Si #8 no está en la base, crear
  `listClassSessions`, `useClassSessionList` y sus handlers como los define `8-listado-clases`. Verificar que
  `npm run typecheck` y `npm test` siguen en verde.
- [x] 1.3 `Popover` en `shared/ui` con la lógica de cierre extraída de `Menu`, y el tono `neutral` de `Badge`.
  Verificar con tests: clic fuera, Escape y Tab cierran y el foco vuelve al disparador; los tests de `Menu` siguen en
  verde.

## 2. `entries`: modelo y hooks

- [x] 2.1 `EntryDraft.classSessionId`, `toRequest`, `sameContent`, `draftFromEntry`, `toEditRequest` y `draftStorage`
  v2 (design.md §6 y §7). Verificar con tests: «Sin clase» sin `classSession`; una clase con `{ id }`; `sameContent`
  distinto con otra clase; `toEditRequest` solo con la clase si es lo único que cambia, con `id` `null` al quitarla y
  sin ella si es la misma; un borrador v1 se lee con `null`.
- [x] 2.2 `saveFailure` con `classInProgress` y `classNotFound`. Verificar con tests de cada `ApiError`.
- [x] 2.3 `useEntryCapture`: la clase se conserva tras guardar y vuelve a `null` al cerrar la hoja; reacción a `409` y
  `404` de la clase con `invalidateDependentQueries` y clave nueva. `useEntryEditor`: `movedFrom` en `onSaved` y los
  mismos fallos. Verificar con tests de hooks contra MSW.
- [x] 2.4 `ClassFieldSlot` y `renderClassField` en `EntryForm`, `EditEntryForm`, `NewEntrySheet`, `AddEntryButton`,
  `EditEntrySheet` y `EditEntryButton`; `onMoved` en las dos últimas; se retiran `destination` y `ClassDestination` de
  #6. Verificar que los tests de #9, #6 y #12 siguen en verde (los de la hoja con clase en curso, montando el campo
  nuevo).
- [x] 2.5 `loggedLate` en `EntryPhrases`/`EntryCard` y `EntryTable` (design.md §5). Verificar con Testing Library:
  «Apuntada después» y «mar 13 oct · 18:14» con `loggedLate`; solo «HH:MM» sin él.

## 3. `class-sessions`: campo y selector

- [x] 3.1 `isLoggedLate`, `pickerGroups` y `classSlot`. Verificar con tests unitarios: posterior al fin → `true`;
  igual o anterior → `false`; clase en curso → `false`; grupos por mes en orden de llegada sin duplicados; «mar 13 oct ·
  18:00–19:05».
- [x] 3.2 `useClassSessionLabel` (caché y respaldo con el resumen de #7). Verificar con tests: sin petición si está en
  la caché; con la petición del resumen si no.
- [x] 3.3 `ClassSessionOptions` y `ClassSessionPicker` (panel en móvil, `Popover` en escritorio) con sus estados.
  Verificar con un test por escenario de «Selector «¿De qué clase es?»» y «Carga, vacío y error del selector», a
  390 px y a 1280 px, incluidos el teclado del `listbox` y «Ver clases anteriores» con la página siguiente.
- [x] 3.4 `ClassSessionField` con sus estados y avisos (design.md §3) y `classSessionFieldSlot`. Verificar con un test
  por escenario de «Campo «Clase» al registrar sin clase en curso», «Campo «Clase» fijo con una clase en curso» y «La
  fecha se avisa y no se edita».

## 4. Composición, «apuntada después» y «Movida a…»

- [x] 4.1 `EntryAction` (`src/app`) pasa `renderClassField={classSessionFieldSlot}` a la hoja global. Verificar con
  pruebas de la hoja: registro con clase pasada (petición con `classSession`), sin clase (sin ella), con clase en curso
  (campo fijo, sin `classSession`), `409` (lo escrito sigue, campo fijo y clave nueva al guardar) y `404`; reintento y
  borrador recuperado con la clase.
- [x] 4.2 `ClassEntries` recibe la clase y pasa `loggedLate`, `renderClassField` y `onMoved`; `ClassSessionPage` (#7) y
  `ActiveClassSessionPage` (#6) le pasan la suya. Verificar con un test de la pantalla de una clase finalizada con una
  entrada apuntada después y otra no, y de la clase en curso sin marcas.
- [x] 4.3 `useEntryMovedNotice` (design.md §7). Verificar con pruebas de pantalla: mover desde «Clase con Sarah» abre
  «Clase del jue 8 oct» con «Movida a «Clase del jue 8 oct»», la entrada sale en el destino y no en el origen;
  «Deshacer» envía la clase anterior y vuelve; quitar la clase se queda con «Quitada de «…»»; editar con clase en curso
  muestra el campo fijo y un `409` deja la hoja abierta con su aviso; un `PATCH` de deshacer fallido avisa.

## 5. Cierre

- [x] 5.1 Revisión a 390 px y a 1280 px de `H75-Hoja-movil` (estados `sin-clase`, `selector`, `pasada`, `en-clase`,
  `editar`, `editar-en-clase`), `H75-Dialogo-escritorio`, `H75-Selector-escritorio`, `H75-Pasada-escritorio` y
  `H75-Movida-*`, sin desplazamiento horizontal. `npm run lint && npm run typecheck && npm test && npm run build` en
  verde y checklist de la definición de hecho de reinalx/spa-lessoner#24 actualizado.
