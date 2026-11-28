## 1. Contrato y mocks

- [x] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#21 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que existen `paths['/class-sessions/{id}/finish']`,
  `paths['/class-sessions/{id}/summary']`, `components['schemas']['ClassSessionSummary']` y `TagCount`, y que coinciden
  con la tabla de design.md (Context).
- [x] 1.2 Handlers de `classSessionHandlers` y factoría de `ClassSessionSummary` (design.md §5). Verificar que
  `npm run typecheck` y `npm test` siguen en verde.

## 2. Modelo y datos

- [x] 2.1 `finishPrompt`, `finishFailure`, `formatTimeRange` y el cambio de `formatDuration` (design.md §2 y §3).
  Verificar con tests unitarios: los cinco textos del diálogo con singular y plural y la variante olvidada («Empezó a las
  15:10 y has apuntado 3 entradas. Terminará ahora, a las 18:30, así que durará 3 h 20 min.», y «ayer»);
  `409 CLASS_SESSION_ALREADY_FINISHED` → `alreadyFinished`, `TypeError` → `offline`, resto → `unexpected`; «mar 13 oct ·
  18:00–19:05 · 1 h 05 min», «1 h», «45 min»; «3 h 20 min» y «3 h» siguen igual.
- [x] 2.2 `pendingLabel`, `topTagBars` y `withEditedEntry` (design.md §3 y §4). Verificar con tests: «1 entrada
  pendiente» / «Le falta…» y «2 entradas pendientes» / «Les falta…»; anchos 100 %, 50 % y 50 % para 2-1-1;
  `withEditedEntry` sustituye la entrada, baja `pendingCount` al completarla, lo sube si deja de estar completa y no
  toca nada si no hay datos en caché.
- [x] 2.3 `finishClassSession`, `getClassSessionSummary`, `useClassSessionSummary` (clave y `dependsOn`) y
  `useFinishClassSession` (design.md §2). Verificar con tests de hooks contra MSW: el resumen se vuelve a pedir tras
  `invalidateDependentQueries(queryClient, 'entries')` y tras invalidar `['class-sessions']`; al finalizar, la clase en
  curso pasa a `null` solo después de que la ruta sea `/clases/<id>`, con `replace` desde `/clases/en-curso`; borra
  la marca «Sigo en clase»; el toast «Clase finalizada a las 19:05» sale con `200` y no con `409`.

## 3. Finalizar

- [x] 3.1 `FinishClassSessionDialog` y `FinishClassSessionButton`, en el hueco `actions` de `ActiveClassHeader` (#6) y
  en `ForgottenClassBanner` (#5). Verificar con Testing Library + MSW, un test por escenario de los requisitos
  «Finalizar la clase con confirmación», «Texto de la confirmación», «Finalizar» y «Fallo al finalizar»: abrir desde la
  cabecera y desde el aviso; «Seguir en clase» y Escape sin peticiones; textos con 6/2, 6/1, sin entradas y olvidada;
  «Finalizando…» deshabilitado y sin cerrar; sin conexión con su aviso y «Reintentar» que acaba bien; `409` que abre el
  resumen sin aviso. Actualizar el test de #6 que exigía que la cabecera no mostrara «Finalizar».
- [x] 3.2 Prueba de pantalla: desde `/clases/en-curso`, finalizar acaba en `/clases/<id>` con el aviso, sin pasar por
  «Clases», el indicador ofrece «Empezar clase» y «Volver» no lleva a la clase en curso.

## 4. Pantalla de una clase

- [x] 4.1 `EntryPhrases` extraído de `EntryCard` y exportado desde `entries`, y `ClassHeader` extraído de
  `ActiveClassHeader` (design.md §1 y §3). Verificar que los tests de `EntryCard` y `ActiveClassHeader` de #6 siguen en
  verde.
- [x] 4.2 `TopTags`, `PendingEntriesCard` y `ClassSummary` (design.md §3). Verificar con Testing Library: contadores del
  resumen; etiquetas con chip, número y barra en orden, y sin sección si no hay; tarjeta en singular y plural con
  «Completarlas ahora»; «Todo completado» solo si las pendientes pasan a 0 en la visita; «Clase sin errores» con su
  texto y sin etiquetas ni entradas.
- [x] 4.3 `ClassSessionPage`, ruta `clases/:id` con `ownHeader` y `sessionIndicator: 'desktop'`, y `AppLayout` sin la
  banda de móvil en esa ruta (design.md §3). Verificar con Testing Library + MSW los escenarios de «Pantalla de una
  clase», «Entradas de la clase en el resumen» y «Carga y error…»: cabecera con franja y nota a 390 px y 1280 px;
  «Clases» marcada; «Editar título y nota» que actualiza la cabecera; clase en curso que sustituye la ruta; tarjetas en
  móvil y tabla en escritorio con «Entradas · 6»; esqueleto solo sin datos; error con «Reintentar»; `404` con «Esta
  clase no existe.».

## 5. Completar pendientes

- [x] 5.1 `Sheet` con `size="full"` (design.md §4). Verificar con `Sheet.test.tsx`: sin asa y a pantalla completa a 390
  px, diálogo centrado en escritorio, y la hoja normal sin cambios.
- [x] 5.2 `CompletePendingSheet` y `PendingEntryStep` con `useEntryEditor`, `ExplanationField`, `TagPicker` y
  `withEditedEntry` (design.md §4). Verificar con Testing Library + MSW un test por escenario de «Completar
  pendientes»: orden de la más antigua a la más reciente, «1 de 2» y la barra, frase en solo lectura con lo que cambia
  resaltado, valores ya guardados en los campos; «Guardar y siguiente» envía solo lo que cambia y avanza; sin cambios
  avanza sin petición; «Saltar» sin petición; «Guardar y terminar» vuelve al resumen con «Todo completado» sin ver antes
  la tarjeta; cerrar a medias deja «1 entrada pendiente»; sin conexión conserva lo escrito con «Reintentar»; entrada
  borrada con «Esta entrada ya no existe.» y paso a la siguiente; no se cierra mientras guarda.

## 6. Revisión y cierre

- [x] 6.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#21, a 390 px y a 1280 px, los
  estados de las mesas `H19-*`: diálogo (confirmar, finalizando, error y olvidada, desde la cabecera y desde el aviso),
  resumen recién finalizado, pasado, completado y sin entradas, y «Completar pendientes» en sus dos pasos. Sin
  desplazamiento horizontal de la página y el botón «Añadir» sin tapar la última tarjeta.
- [x] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#7 actualizado.
