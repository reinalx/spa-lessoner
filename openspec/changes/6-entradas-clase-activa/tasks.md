## 1. Contrato, mocks y base de pruebas

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#18 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que existen `paths['/class-sessions/{id}/entries']`,
  `components['schemas']['ClassSessionEntries']` y `Entry.classSessionId: string | null`, y que coinciden con la tabla
  de design.md (Context).
- [ ] 1.2 Mocks: `classSessionHandlers.entries(id, data)`, `entriesUnavailable(id)` y una factoría de
  `ClassSessionEntries`; `entriesHandlers.registered` con `classSessionId`, y `classSessionId: null` en los mocks de
  `Entry` de #9. Registrar el handler de entradas en los tests que montan el layout con una clase en curso. Verificar
  que `npm run typecheck` y `npm test` siguen en verde.
- [ ] 1.3 `matchMedia` de prueba con ancho (390 px por defecto) y `setViewport` en `shared/test`, `useMediaQuery` en
  `shared/ui` y el icono `back` (design.md §4 y §8). Verificar con tests: `useMediaQuery('(min-width: 900px)')` es
  `false` a 390 px, `true` tras `setViewport('desktop')` y reacciona al evento `change`; el splash sigue sin esperar
  (reduced motion).
- [ ] 1.4 Refresco de #11: si `src/shared/api/dependentQueries.ts` aún no está en la base, crearlo y usarlo en
  `useEntryCapture` exactamente como `11-anadir-y-refrescar` (§1 de su design), con sus tests; si ya está, nada.
  Verificar que `invalidateDependentQueries(queryClient, 'entries')` invalida una consulta con
  `meta: { dependsOn: ['entries'] }`.

## 2. `entries`: piezas reutilizables

- [ ] 2.1 `entryKind` y `markCorrection` (design.md §4). Verificar con tests unitarios: `entryKind` → `'error'`;
  `markCorrection` resalta «built», «the problem to me», «He is said to be» y «am 30 years old» en los ejemplos del
  diseño, nada si no hay cambio y toda la frase si no hay nada en común.
- [ ] 2.2 `EntryCard` y `EntryTable` exportadas desde `index.ts`. Verificar con Testing Library: tipo «Error»,
  «Pendiente» solo si `pending`, hora `HH:MM` local, frase original tachada, fragmento resaltado, explicación si la hay,
  columnas de la tabla, caja con desplazamiento horizontal y resalte con `highlighted` / `highlightedIds`.
- [ ] 2.3 `EntryPhraseFields` (extraído de `EntryForm`) y opciones `draftSlot` y `savedMessage` de `useEntryCapture`
  (design.md §5). Verificar que los tests de `EntryForm` y `NewEntrySheet` de #9 siguen en verde y que un borrador con
  `draftSlot` va a su propia clave de `localStorage`.
- [ ] 2.4 `InlineEntryForm` con la pista y el aviso de guardado (design.md §5). Verificar con tests: Enter pasa de «Lo
  que dije» a «Cómo se dice» y después envía; «Guardada. Ya puedes apuntar la siguiente.» sustituye a la pista y la pista
  vuelve al escribir; vacío y con el foco en «Lo que dije» tras guardar; `onSaved` recibe la entrada; un fallo guarda el
  borrador en su ranura y no aparece en la hoja.
- [ ] 2.5 `ClassDestination` y las props `destination` y `onSaved` de `AddEntryButton` y `NewEntrySheet` (design.md
  §6). Verificar con tests: con `destination`, el campo «Clase» con el nombre, «En curso», el candado accesible y la
  nota de #76, sin «Cambiar»; sin `destination`, no aparece; la petición no lleva `classSessionId`; aviso «Guardada en la
  clase…» si la respuesta trae `classSessionId` y el de siempre si trae `null`.

## 3. `class-sessions`: datos

- [ ] 3.1 `listClassSessionEntries`, `useClassSessionEntries` (clave, `meta: { dependsOn: ['entries'] }` y
  `staleTime`) y `meta: { dependsOn: ['entries'] }` en `useActiveClassSession` (design.md §2). Verificar con tests de
  hooks contra MSW que las dos se vuelven a pedir tras `invalidateDependentQueries(queryClient, 'entries')`.
- [ ] 3.2 `withSavedEntry`, `countLabel` y `useRecordSavedEntry` (design.md §2). Verificar con tests: inserta arriba y
  suma un error; no duplica una entrada que ya está; no toca la caché con `classSessionId` `null` ni si no hay datos de
  esa clase; «1 error», «2 errores», «1 mejora», «0 mejoras».
- [ ] 3.3 `useNewlyAdded` (design.md §4). Verificar con tests (temporizadores falsos): no resalta lo de la primera
  carga; resalta un id nuevo y lo suelta a los 4 s.

## 4. `class-sessions`: pantalla e indicador

- [ ] 4.1 `ActiveClassHeader` y `EntryCounters` (design.md §3). Verificar con tests: título o nombre por defecto, «En
  curso · 00:42» que avanza, «Empezó a las 18:00» y «Empezó ayer a las 18:00», nota; «Volver» con y sin pantalla
  anterior; menú con «Editar título y nota» (abre la hoja de #5 y la cabecera muestra el título guardado) y «Cerrar
  sesión» solo en móvil; sin «Finalizar»; contadores en singular y plural.
- [ ] 4.2 `ClassEntries` y `ActiveClassSessionPage` con sus estados (design.md §3 y §4). Verificar con Testing Library
  + MSW, un test por escenario de `specs/class-sessions/spec.md`: tarjetas a 390 px y tabla en escritorio, la más
  reciente arriba; vacío de móvil (con la pista) y de escritorio; esqueleto solo sin datos; error con «Reintentar» que
  recupera; `204` sustituye la ruta por «Clases»; guardar desde el formulario fijo y desde la hoja pone la entrada
  arriba, resaltada, sube los contadores y vuelve a pedir las dos consultas sin esqueleto.
- [ ] 4.3 Ruta y layout: `clases/en-curso` con `ActiveClassSessionPage` y `handle.ownHeader`, `AppLayout` sin barra
  superior en esa ruta, `end` solo en `/`, `ClassSessionIndicator` oculto en la ruta y `EntryAction` en `primaryAction`
  (design.md §3 y §6). Verificar con `AppLayout.test.tsx` y `router.test.tsx`: «Clases» marcada en `/clases/en-curso`,
  sin indicador ni barra superior del layout ahí, y la hoja con el campo «Clase» en «Registros» si hay clase en curso.
- [ ] 4.4 Contadores en `ActiveClassBanner` (design.md §7). Verificar con tests: «4 errores · 0 mejoras» bajo «Clase en
  curso · 00:42», hueco mientras carga, sin línea si falla, y «5 errores · 0 mejoras» tras guardar desde otra pantalla
  sin recargar.

## 5. Revisión y cierre

- [ ] 5.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#18, a 390 px y a 1280 px, los
  estados de las mesas `H16-*`: clase con entradas, vacía, hoja y guardada, menú, cargando, error de carga, escritorio
  con el formulario fijo, vacía y guardada. Sin desplazamiento horizontal de la página, el botón «Añadir» sin tapar la
  última tarjeta y el resalte que se desvanece.
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#6 actualizado.
