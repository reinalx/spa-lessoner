## 1. Contrato y mocks

- [x] 1.1 Rama apilada sobre la de reinalx/spa-lessoner#22. `npm run api:sync` con `mic-lessoner` en la rama de
  reinalx/mic-lessoner#73 y commit de `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que existen
  `ErrorsByTag`, `TagErrors`, `TagTrend` y `untagged` en la consulta de `/entries`.
- [x] 1.2 `testing/metricsHandlers.ts`: `errorsByTag(overrides)` y handlers de `GET /api/metrics/errors-by-tag` (datos
  del diseño, sin comparación, sin errores en el periodo, sin errores en ninguno y `500`), y uno vacío en los handlers
  por defecto de Métricas (design.md §7). Verificar que `npm test` sigue en verde.

## 2. Registros: «Sin etiqueta» y abrir con filtros (`entries`)

- [x] 2.1 `NO_TAG`, `toCriteria` con `untagged`, `EntryListCriteria`, `tagsLabel`, `desktopTagsLabel` y
  `usePruneMissingFilters` (design.md §6). Verificar con tests unitarios: `[NO_TAG]` → `untagged: true` sin `tagId`;
  `[id, NO_TAG]` → los dos; valores «Sin etiqueta», «Gramática +1» y «Etiquetas · 2»; el prune no quita `NO_TAG`.
- [x] 2.2 «Sin etiqueta» en `TagsSection` del panel y en el desplegable de etiquetas de `EntryFilterBar`. Verificar con
  Testing Library y MSW: marcarlo pide `untagged=true`, «Ver N entradas» se actualiza, el chip activo dice «Sin
  etiqueta», «Limpiar» lo desmarca y el escenario de escritorio «Gramática» + «Sin etiqueta» → «Etiquetas · 2».
- [x] 2.3 Ampliar `useOpenEntriesInPeriod` con `type` y `tagIds` y exportar `NO_TAG` en `index.ts`. Verificar con un
  test: aplica solo periodo, tipo y etiqueta, vacía la búsqueda y navega a Registros; sin `extra` hace lo mismo que en
  #22.

## 3. Datos y textos de la sección (`metrics`)

- [x] 3.1 `getErrorsByTag`, `useMetricsSummary` devolviendo su `query` y `useErrorsByTag` (design.md §2). Verificar con
  un test del hook: manda los mismos cinco parámetros que el resumen y mantiene los datos al cambiar de periodo.
- [x] 3.2 `model/errorsByTagView.ts` y el veredicto `new` en `Verdict`/`tones.module.css` (design.md §3). Verificar con
  tests unitarios con los datos del diseño: subtítulos con y sin comparación; estados `ranking`, `noErrors` («En 1–10
  nov apuntaste 19.») y `noErrorsEither`; «Sube»/«Baja»/«Estable»/«Nueva» con su flecha; «Sin etiqueta» atenuada;
  anchos de barra; frases «6 errores menos», «1 error menos», «Ya no la fallas»; «Ninguna etiqueta ha bajado frente a
  1–10 nov.»; pistas de móvil, escritorio y sin comparación; `aria` de filas y destacados; destinos con `NO_TAG`.

## 4. Componentes (mesas de la página «#71 Por tipo de error»)

- [x] 4.1 `MostErrorsCard`, `ImprovementsCard` y `NoErrorsCard` según `H71-PorTipo-movil` y
  `H71-PorTipoSinErrores-movil`. Verificar con Testing Library: puestos, unidades, «antes → ahora», frase sin mejoras y
  las dos variantes de la tarjeta sin errores; cada fila es un enlace con su nombre accesible.
- [x] 4.2 `TagRanking` y `TagRankingRow` según `H71-PorTipo-movil` (6 filas, «Ver las 10 etiquetas» / «Ver menos»,
  fundido de 200 ms, flecha que gira), `H71-PorTipoSinAnterior-movil` (sin veredicto) y `H71-PorTipo-escritorio`
  (tabla completa). Verificar con Testing Library: 6 filas y botón con `aria-expanded`; al pulsar, 10 y «Ver menos»;
  en escritorio 10 sin botón; sin comparación no hay `VerdictPill`.
- [x] 4.3 `ErrorsByTagSkeleton` (`H71-PorTipoCargando-movil`) y `ErrorsByTagSection` con el aviso de
  `H71-PorTipoFallo-movil`. Verificar con Testing Library: esqueleto solo con `isPending`; aviso y «Reintentar» que
  vuelve a pedir; columna de 360 px y ranking a la derecha en escritorio.

## 5. Composición

- [x] 5.1 `ErrorsByTagSection` en `MetricsPage` debajo de «Evolución», con su misma condición de visibilidad, las
  etiquetas de los tramos y `useOpenEntriesInPeriod` (design.md §5). Verificar con el test de app
  `src/app/metricsErrorsByTag.test.tsx`: pide `errors-by-tag` con los parámetros del resumen; error solo en la sección
  con el resumen visible y reintento; tocar «Preposiciones» abre Registros con «1 dic – 10 dic», «Error» y
  «Preposiciones» (petición con `type=ERROR`, `tagId` y el periodo); tocar «Sin etiqueta» pide `untagged=true`; sin
  nada apuntado solo se ve el estado vacío de Métricas.

## 6. Cierre

- [ ] 6.1 Comprobar en el navegador a 390 px y en escritorio frente a las mesas `H71-*` (estados, desplegar el ranking,
  tocar etiquetas, movimiento reducido) y el filtro «Sin etiqueta» de Registros.
- [ ] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de hecho
  de #23 marcado.
