## 1. Contrato

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync`, con `mic-lessoner` en la rama de reinalx/mic-lessoner#70
  (`feat/70-evolucion-errores`, o `MIC_LESSONER_DIR` apuntando a ella), y commitear `openapi.yml` y `schema.d.ts`.
  Verificar que `schema.d.ts` incluye `/metrics/evolution` con `from`, `to`, `granularity` y `timeZone` obligatorios,
  `MetricsEvolution`, `EvolutionPeriod`, `PeriodComparison`, `EvolutionTrend`, `TrendBlockAverage`,
  `EvolutionGranularity` y `TrendBlock`, y que `npm run typecheck` pasa.

## 2. Feature `metrics`: datos y reglas

- [ ] 2.1 `testing/metricsHandlers.ts`: `metricsEvolution(overrides)` y handlers de la evolución (design.md §8), con el
  de evolución vacía incluido en los handlers por defecto para que los tests existentes de Métricas sigan en verde.
- [ ] 2.2 `model/evolutionGranularity.ts` (design.md §2). Verificar con tests unitarios: Semana → `WEEK`; Mes, 3 meses y
  Año → `MONTH`; 1–31 mar → `WEEK`; 1 mar – 1 abr → `MONTH`.
- [ ] 2.3 `api/metricsApi.ts` (`getMetricsEvolution`) y `hooks/useMetricsEvolution.ts` (design.md §2). Verificar con un
  test de hook + MSW: envía `from`, `to`, `granularity` y `timeZone`; mantiene la serie anterior al cambiar de periodo;
  se vuelve a pedir al invalidar `entries`.
- [ ] 2.4 `model/evolutionView.ts` (design.md §3). Verificar con tests unitarios los textos de la spec: subtítulos
  («las últimas 12», «desde el 2 nov», «desde abril», con año si no es el actual); etiquetas y nombres de semanas y meses
  («Esta», «Esta semana», «Diciembre de 2025»); fechas recortadas a hoy en curso («7–10 dic · 1 clase terminada»); «—»
  sin media; botón «Ver el registro» / «Ver los 11 registros» y sin botón sin registros; comparación con «la semana
  anterior», «la semana del 9 nov» y «en octubre», y «Casi lo mismo…» con `SAME`; tendencia `BETTER`, `WORSE` y `SAME`
  por semanas y por meses; «Aún faltan clases…» con sus tres porqués; descripción accesible con los huecos.
- [ ] 2.5 `model/chartGeometry.ts` (design.md §4). Verificar con tests unitarios: topes de escala (media 6,5 → 8; barras
  54 → 60); la línea se corta en los periodos sin media; segmentos de bloque sobre sus periodos; banda del primer al
  último periodo elegido; `indexAt(x)` en los bordes de las columnas.

## 3. Feature `metrics`: sección

- [ ] 3.1 `MeasureTabs` según las pestañas de `H68-Metricas-movil` (design.md §6). Verificar con Testing Library:
  `tablist` «Medida», «Media por clase» seleccionada al entrar, cambio con clic y con flechas.
- [ ] 3.2 `AverageChart` y `BarsChart` según `H68-Metricas-movil` y `H68-Metricas-escritorio` (por semanas y por meses):
  huecos «Sin clases», punto en cero, punto hueco y barras rayadas en curso, discontinuas de los bloques y banda con su
  nombre. Verificar con tests de componentes la descripción accesible y los elementos de cada caso de la spec «Gráfica
  con dos medidas».
- [ ] 3.3 `ChartScrubber` (design.md §5). Verificar con Testing Library: tocar un periodo lo marca (`aria-pressed`) y
  volver a tocarlo lo desmarca; teclado; arrastre con `pointerdown`/`pointermove` cambia de periodo.
- [ ] 3.4 `TrendLine` y `PeriodFigures` según `H68-Metricas-movil` (sin tocar), `H68-Periodo-movil`,
  `H68-PeriodoEnCurso-movil`, `H68-PeriodoSinClases-movil` y `H68-PocosDatos-movil`. Verificar con tests de componentes
  los escenarios de «Línea de tendencia» y «Cifras de un periodo», incluida la X «Cerrar las cifras».
- [ ] 3.5 `EvolutionSkeleton` y `EvolutionSection` con los estados de `H68-EvoCargando-movil` y `H68-EvoError-movil`, la
  columna de escritorio de `H68-Metricas-escritorio` / `H68-Periodo-escritorio` y el movimiento del diseño con su
  variante de movimiento reducido. Verificar con Testing Library: esqueleto con `isPending`; «No se ha podido cargar tu
  evolución.» y «Reintentar» que vuelve a pedir; sin periodos no se pinta; el periodo elegido se limpia al cambiar de
  granularidad.

## 4. Composición

- [ ] 4.1 `entries`: `useOpenEntriesInPeriod` exportado en `index.ts` (design.md §7). Verificar con un test: aplica solo
  el periodo propio, quita los demás filtros y la búsqueda y navega a Registros.
- [ ] 4.2 `MetricsPage`: `EvolutionSection` debajo del resumen con `evolutionGranularity`, el tramo de
  `useMetricsSummary`, la etiqueta de la banda y `useOpenEntriesInPeriod` (design.md §6). Verificar con el test de app
  `src/app/metricsEvolution.test.tsx`: Semana pide `WEEK` y Mes `MONTH`; error solo en la evolución con el resumen
  visible y reintento; «Ver los 11 registros» abre Registros con 16–22 nov como único filtro y el del mes en curso con
  1–10 dic; sin actividad solo se ve el estado vacío de Métricas.

## 5. Cierre

- [ ] 5.1 Comprobar en el navegador a 390 px y en escritorio frente a las mesas de `#68 Evolución` (tocar, arrastrar,
  cambiar de pestaña y de periodo, estados).
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de #22 marcado.
