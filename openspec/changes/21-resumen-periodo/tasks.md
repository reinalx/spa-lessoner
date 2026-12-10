## 1. Contrato

- [x] 1.1 Sincronizar el contrato con `npm run api:sync`, con `mic-lessoner` en la rama de reinalx/mic-lessoner#67
  (`feat/67-resumen-periodo`, o `MIC_LESSONER_DIR` apuntando a ella), y commitear `openapi.yml` y `schema.d.ts`.
  Verificar que `schema.d.ts` incluye `/metrics/summary` con los cinco parámetros obligatorios, `MetricsSummary`,
  `PeriodMetrics`, `MetricsChanges`, `IndicatorChange` y `MetricTrend`, y que `npm run typecheck` pasa.

## 2. Feature `metrics`: datos y reglas

- [x] 2.1 `testing/metricsHandlers.ts` (design.md §7), tipado con `schema.d.ts`. Verificar que `npm run typecheck`
  falla si una respuesta no encaja con el esquema (comprobado en local y revertido).
- [x] 2.2 `model/periods.ts` (design.md §2). Verificar con tests unitarios, con hoy = 10 dic 2026 en `Europe/Madrid`:
  Mes → 1–10 dic / 1–10 nov; Semana → 7–10 dic / 30 nov – 3 dic; 3 meses → 10 sep – 10 dic / 10 jun – 9 sep; Año →
  1 ene – 10 dic / 1 ene – 10 dic 2025; Mes el 31 mar 2027 → 1–28 feb; Año el 29 feb 2028 → hasta el 28 feb 2027;
  Semana un lunes → un solo día; comparación automática de 1–10 dic → 21–30 nov; `todayIn` a las 23:30 UTC del 9 dic
  da 10 dic en Madrid.
- [x] 2.3 `model/rangeLabel.ts` y `model/summaryView.ts` (design.md §3). Verificar con tests unitarios: etiquetas
  «1–10 dic», «30 nov – 3 dic», «1 ene – 10 dic 2025», cruce de año; media «3,5» con «↓ A mejor» y «1,5 menos por clase
  que en 1–10 nov.»; «Igual que en…»; «Sin clases» con su frase; «Sin datos de … para comparar.» sin barra;
  proporción «—» sin mejoras y «· antes 6,7»; tarjetas «↓ 6 · mejor», «↑ 3 · más», «= igual», «sin comparar» y errores
  con `trend` `null` → «↓ 6 · menos» neutro; `isEmpty`.
- [x] 2.4 `api/metricsApi.ts` y `hooks/useMetricsSummary.ts` (design.md §4). Verificar con un test de hook + MSW: envía
  `from`, `to`, `compareFrom`, `compareTo` y `timeZone` del atajo; mantiene los datos anteriores al cambiar de periodo;
  se vuelve a pedir al invalidar `entries`.

## 3. Feature `metrics`: pantalla

- [x] 3.1 `PeriodSwitch` según el selector de `H65-Metricas-movil` / `H65-Metricas-escritorio` (design.md §5).
  Verificar con Testing Library: `radiogroup` con «Semana», «Mes», «3 meses», «Año»; `aria-checked` del elegido; flechas
  izquierda / derecha cambian y enfocan; con `value` `null` ninguno marcado.
- [x] 3.2 `RangeLine`, `AverageCard`, `RatioCard`, `TotalCards` y `MetricsSkeleton` según `H65-Metricas-movil` (estados
  `datos`, `sinAnterior`, `sinClases`, `cargando`) y `H65-Metricas-escritorio`, con el movimiento del diseño y su
  variante de movimiento reducido. Verificar con tests de componentes de los textos de los escenarios de la spec
  «Media…», «Proporción y totales» y «Sin datos de comparación».
- [x] 3.3 `DateRangeSheet` según `H65-Fechas-movil` (`auto`), `H65-FechasDistinta-movil`, `H65-FechasError-movil` y
  `H65-Fechas-escritorio`. Verificar con Testing Library los escenarios de «Elegir fechas propias»: se abre con las
  fechas vistas; comparación automática y su texto; editar → «Fechas elegidas por ti.» y «Usar la automática»; barras
  «10 días» / «30 días» y aviso; fechas al revés (periodo y comparación) → mensaje, `aria-invalid` y «Ver métricas»
  desactivado; `max` = hoy; cerrar sin aplicar no cambia nada.
- [x] 3.4 `MetricsPage` (design.md §5) con el estado del periodo, «Mes» al entrar, la hoja, `emptyAction`, el aviso de
  clase en curso en móvil y los estados `H65-Cargando-movil`, `H65-Vacia-movil` y `H65-Error-movil`. `index.ts` exporta
  `MetricsPage` y `metricsHandlers`. Verificar con Testing Library + MSW: esqueleto mientras carga; vacío con «Nada apuntado en este
  periodo»; error con «No se han podido cargar las métricas.» y «Reintentar» que vuelve a pedir; aplicar un rango
  propio desmarca los atajos y pide esas fechas; elegir un atajo vuelve a sus fechas.

## 4. Composición

- [x] 4.1 `class-sessions`: `ActiveClassNotice({ detail })` exportado desde `index.ts` (design.md §6). Verificar con un
  test: con clase en curso muestra «Clase en curso · <tiempo>», el `detail` y «Ver clase»; sin clase no pinta nada; el
  aviso de clase olvidada se mantiene; los tests de `ClassSessionIndicator` siguen en verde.
- [x] 4.2 `entries`: `label` opcional en `AddEntryButton` (en línea) y en `EntryAction`. Verificar que los tests de
  `AddEntryButton` y del estado vacío de entradas siguen en verde y que con `label` se ve ese texto.
- [x] 4.3 `router.tsx`: `metricas` con `MetricsPage`, `emptyAction={<EntryAction variant="inline" label="Registrar un
  error" />}` y `sessionIndicator: 'desktop'`; quitar el texto provisional. Verificar con
  `src/app/periodMetrics.test.tsx`: entrar en `/metricas` muestra «Mes» y «1–10 dic frente a 1–10 nov»; con clase en
  curso en móvil se ve el aviso de Métricas y no la banda general; «Registrar un error» abre la hoja de nueva entrada y,
  al guardar, se vuelve a pedir el resumen.
- [x] 4.4 Borrar `PlaceholderPage` (y su CSS) y `notAvailable.test.tsx`, y adaptar `activeClass.test.tsx` y
  `addEntryAnywhere.test.tsx`, que usaban `/metricas` como sección cualquiera (design.md §6): la comprobación de la
  banda con «4 errores · 0 mejoras» pasa a otra sección y el resto activa `metricsHandlers`. Verificar que
  `npm test` pasa entero, `router.test.tsx` incluido.

## 5. Cierre

- [x] 5.1 Comprobar en el navegador a 390 px y a 1280 px contra las mesas `H65-*` (selector, línea, tarjeta oscura,
  proporción, totales, hoja / diálogo y estados), también con movimiento reducido.
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de #21 marcado.
