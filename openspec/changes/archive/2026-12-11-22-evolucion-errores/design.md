## Context

Ver proposal.md (Why). Lo que ya existe y condiciona el diseño (change `21-resumen-periodo`, mergeado en #88):

- `MetricsPage` guarda el `PeriodChoice` en estado local («Mes» al entrar) y `useMetricsSummary(choice)` resuelve los
  tramos con `rangesFor(choice, todayIn(deviceTimeZone(), now))`. El resumen es un bloque `Summary` con su esqueleto,
  su `LoadFailure` y su `EmptyState` («Nada apuntado en este periodo»). En escritorio, dos columnas a la misma altura.
- `model/periods.ts` (`days`, `DayRange`, `Preset`), `model/rangeLabel.ts` (`shortDay`, `datedDay`, `rangeLabel`),
  `model/summaryView.ts` (`Verdict`, `Tone`, número con coma decimal) y `components/VerdictPill.tsx` con
  `tones.module.css`. `entrance.module.css` tiene la entrada de las tarjetas.
- No hay librería de gráficas: las barras de #65 son `div` con `scaleX`. El diseño de #68 es SVG.
- Registros guarda sus filtros en un store en memoria (`entries/model/entryFiltersStore.ts`, `useEntryFilters` con
  `apply`) y la búsqueda en `entrySearchStore` (`resetEntrySearch`); no hay filtros en la URL. Un periodo propio es
  `{ preset: 'custom', from, to }` y Registros filtra por el momento en que se apuntó cada registro. La ruta de Registros
  es `/`.
- Las features se usan entre sí por su `index.ts` (`MetricsPage` ya importa `ActiveClassNotice` de `class-sessions`).

## Goals / Non-Goals

**Goals:**
- Implementar las mesas de `#68 Evolución` con la lógica (granularidad, textos, geometría) en funciones puras testeadas
  y los componentes casi sin lógica.
- Usar el contrato de `70-evolucion-errores` tal cual: veredictos, bloques y comparaciones vienen del servidor.

**Non-Goals:**
- Añadir una librería de gráficas.
- Mover a `shared` las utilidades de fechas de `metrics` y `entries`.

## Decisions

### 1. Contrato (de reinalx/mic-lessoner#70, change `70-evolucion-errores`)

`GET /api/metrics/evolution?from&to&granularity&timeZone` (todos obligatorios; `from`–`to` el periodo elegido, el mismo
del resumen; `granularity` `WEEK | MONTH`; zona IANA del dispositivo). Respuesta `MetricsEvolution`:

```
granularity: 'WEEK' | 'MONTH'
periods: [{                                   // del más antiguo al más reciente, ≤ 12, [] sin actividad
  period: { from, to, days },                 // semana lunes–domingo o mes natural, completos
  metrics: { errors, improvements, classes, errorsPerClass: number|null, errorsPerImprovement: number|null },
  inProgress: boolean, inSelection: boolean,
  block: 'RECENT' | 'PREVIOUS' | null,
  comparison: { period, errorsPerClass, difference, trend: 'BETTER'|'WORSE'|'SAME' } | null
}]
trend: {
  recent:   { period, classes, errorsPerClass: number|null },
  previous: { period, classes, errorsPerClass: number|null },
  difference: number | null,
  trend: 'BETTER' | 'WORSE' | 'SAME' | null   // null = sin veredicto
}
```

Errores: `400 VALIDATION_ERROR` y `401`. La SPA nunca manda parámetros no válidos, así que cualquier fallo se trata
igual (`LoadFailure` de la sección); el `401` lo gestiona ya `queryClient`.

- La SPA no juzga: pinta `trend` y `comparison.trend` con `VerdictPill`. Las medias llegan redondeadas a un decimal.
- Las fechas de cada periodo son las del periodo completo; la SPA las recorta a hoy cuando `inProgress` para el texto y
  para el filtro de Registros.

### 2. Granularidad y petición (`model/evolutionGranularity.ts`, `hooks/useMetricsEvolution.ts`)

- `evolutionGranularity(choice, period)`: preset `week` → `WEEK`; `month`, `threeMonths`, `year` → `MONTH`; `custom` →
  `days(period) <= 31 ? 'WEEK' : 'MONTH'`. Es la regla de la historia; se decide en la SPA porque depende del atajo y no
  solo de la duración («Mes» del 1 al 10 va por meses).
- `useMetricsEvolution({ period, granularity, timeZone })` recibe el tramo ya resuelto por `useMetricsSummary` (que
  `MetricsPage` ya tiene), con `queryKey ['metrics', 'evolution', query]`, `meta: { dependsOn: ['entries'] }` y
  `placeholderData: keepPreviousData`: al cambiar de periodo se mantiene la gráfica anterior y se funde con la nueva, sin
  volver al esqueleto (solo con `isPending`).
- Una consulta aparte del resumen: carga y error independientes, como pide la historia, y un `refetch` propio para
  «Reintentar».

### 3. Textos (`model/evolutionView.ts`, puro)

`evolutionView(evolution, { today, selectionLabel })` → todo lo que pinta la sección:

- `subtitle`: «Por semanas · las últimas 12» / «Por semanas · desde el 2 nov» / «Por meses · los últimos 12» / «Por
  meses · desde abril» (con «de 2025» si el primer mes no es del año de hoy).
- Por periodo: etiqueta del eje («21 sep», «Esta»; «abr»), nombre («Semana del 21 sep», «Esta semana»; «Octubre»,
  «Diciembre de 2025» si no es del año de hoy), fechas recortadas a hoy si está en curso (`rangeLabel`), texto de clases,
  media («—»), errores, mejoras, `hasData` (`errors + improvements + classes > 0`), botón («Ver el registro» / «Ver los N
  registros», solo si `errors + improvements > 0`), texto vacío y comparación («0,8 menos por clase que la semana
  anterior (5,0).», «… la semana del 9 nov …», «… en octubre …»; `SAME` → «Casi lo mismo por clase que …»).
- `trend`: veredicto (`↓ A mejor`, `↑ A repasar`, `= Igual`) y frase «Tendencia de 4 semanas: 4,2 errores por clase,
  0,8 menos que las 4 anteriores (5,0).» (`SAME` → «casi lo mismo que …»; `WORSE` → «… más que …»), o `missing` con
  «Aún faltan clases para ver tu evolución» y el porqué:
  - si la serie empieza dentro de los dos bloques: «La tendencia compara tus últimas 4 semanas con las 4 anteriores, y
    aún no tienes tantas.» / «La tendencia compara tus últimos 3 meses con los 3 anteriores, y empezaste en noviembre.»;
  - si no: «…, y en las 4 semanas anteriores no terminaste ninguna clase.» o «…, y en las últimas 4 semanas no has
    terminado ninguna clase.» (y sus versiones por meses).
- `selectionLabel` de la banda: «Esta semana», «Este mes», «Últimos 3 meses», «Este año» o `rangeLabel` de las fechas
  propias; lo calcula `MetricsPage`, que conoce el `PeriodChoice`.
- `chartLabel` (descripción accesible): «Media de errores por clase en las últimas 12 semanas: de 6,5 a 4,0; esta
  semana, en curso, va por 6,0. La semana del 12 de octubre no hubo clases.» y su versión de barras.
- Separar los textos de los componentes deja los casos (pocos datos, en curso, sin clases, comparación saltando huecos)
  en tests unitarios rápidos.

### 4. Gráficas en SVG propio (`model/chartGeometry.ts`, `components/AverageChart.tsx`, `components/BarsChart.tsx`)

- Sin librería: son una línea y unas barras con 12 columnas como mucho, y el diseño pide detalles (huecos, banda,
  rayado, discontinuas) que una librería obligaría a sobrescribir. Se evita además una dependencia pesada en una PWA que
  se usa en el móvil.
- `chartGeometry` (puro): columnas de ancho `width / n`; escala Y con tope «redondo» (media: múltiplo de 4, mínimo 4;
  barras: múltiplo de 15, mínimo 15) y tres marcas (0, la mitad y el tope); segmentos de la línea cortados en los periodos sin media; posiciones de los
  puntos (hueco si `inProgress`); segmento discontinuo de cada bloque sobre los periodos con su `block`, a la altura de
  `trend.recent/previous.errorsPerClass`; extensión de la banda (primer y último periodo con `inSelection`); y el índice
  de periodo para una X dada (arrastre).
- El SVG se dibuja con `viewBox` y ancho 100 % (326 px en la mesa móvil, 566 px en escritorio); los textos del eje
  muestran 4 etiquetas por semanas («21 sep», «19 oct», «16 nov», «Esta») y todas por meses, como en el diseño.
- Colores y trazos del diseño: naranja para errores y azul para mejoras (los de #65), amarillo para la banda y el punto
  tocado, hueco punteado «Sin clases» y barras rayadas con un `pattern` del SVG.

### 5. Interacción (`components/ChartScrubber.tsx`)

- Encima de la gráfica, una fila de botones transparentes, uno por periodo, con `aria-label` («Semana del 21 sep: 6,5
  errores por clase», «…: sin clases») y `aria-pressed`: se puede tocar, tabular y pulsar con el teclado. El contenedor
  lleva `aria-label="Toca un periodo para ver sus cifras"`.
- Arrastre: `pointerdown` + `setPointerCapture` y `pointermove` eligen el periodo bajo el dedo con
  `chartGeometry.indexAt(x)`; `touch-action: pan-y` para que el scroll vertical de la página siga funcionando.
- Estado del periodo elegido local de la sección (`useState<number | null>`), indexado por `period.from` para que no se
  pierda ni apunte a otro periodo al refrescar; se limpia al cambiar de granularidad.
- Movimiento del diseño: al cambiar de pestaña se desliza el subrayado y la gráfica se funde con 2 px de desenfoque
  (200 ms); la línea guía y el punto se deslizan al cambiar de periodo (320 ms, `cubic-bezier(0.23, 1, 0.32, 1)`) y las
  cifras sustituyen a la tendencia con un fundido (`aria-live="polite"`). Con `prefers-reduced-motion`, solo fundidos.

### 6. Componentes (`components/`, `pages/MetricsPage.tsx`)

| Componente | Mesa de trabajo | Notas |
| --- | --- | --- |
| `EvolutionSection` | `H68-Metricas-movil`, `H68-Metricas-escritorio` | Cabecera «Evolución» + subtítulo (`h2`, la misma cabecera que usará #71); estados datos, `H68-PocosDatos-movil`, `H68-EvoCargando-movil` y `H68-EvoError-movil`. No se pinta si `periods` está vacío. |
| `MeasureTabs` | pestañas de las dos mesas | `tablist` «Medida» con «Media por clase» y «Errores y mejoras», subrayado deslizante con `transform`. No se reutiliza `PeriodSwitch` (otro aspecto y `radiogroup`). |
| `AverageChart` / `BarsChart` | gráfica de las dos mesas | Ver §4. |
| `ChartScrubber` | toques de `H68-Periodo-movil` | Ver §5. |
| `TrendLine` | pie de la tarjeta; columna derecha en escritorio | `VerdictPill` + frase, o «Aún faltan clases…» (`H68-PocosDatos-movil`). |
| `PeriodFigures` | `H68-Periodo-movil`, `H68-PeriodoEnCurso-movil`, `H68-PeriodoSinClases-movil`, `H68-Periodo-escritorio` | Nombre, «En curso», fechas y clases, X «Cerrar las cifras», tres cifras (`dl`), comparación con `VerdictPill` y botón «Ver los N registros»; o solo la frase de periodo vacío. |
| `EvolutionSkeleton` | `H68-EvoCargando-movil` | Con la forma de la tarjeta, `role="status"` «Cargando tu evolución». |

- Escritorio (`useMediaQuery(DESKTOP_QUERY)`): tarjeta con la gráfica a la izquierda y una columna a la derecha con la
  tendencia en grande y la pista «Haz clic en una semana / un mes de la gráfica para ver sus cifras.»; al elegir un
  periodo, la columna muestra `PeriodFigures` sin mover la gráfica. La columna se sombrea al pasar el ratón por la
  gráfica.
- `MetricsPage` pinta `EvolutionSection` debajo de `Summary` en todos sus estados salvo cuando el resumen está vacío y la
  evolución no tiene periodos (así se mantiene solo el estado vacío de Métricas). Con el resumen vacío y evolución con
  datos (p. ej. un periodo propio sin nada), la sección se ve: el usuario sí tiene historia.

### 7. Abrir Registros con un periodo (`entries`)

- `entries` exporta `useOpenEntriesInPeriod()` → `(range: { from: string; to: string }) => void`, que aplica
  `{ ...NO_FILTERS, period: { preset: 'custom', from, to } }` en `useEntryFilters`, llama a `resetEntrySearch()` y navega
  a `/`. Vive en `entries` porque el store de filtros es interno suyo; `metrics` solo lo importa de `@/features/entries`.
- Se quitan los demás filtros y la búsqueda para que Registros muestre exactamente los N registros del botón; el
  servidor cuenta los totales de cada periodo por el momento en que se apuntaron, igual que filtra Registros.
- Alternativa descartada: pasar las fechas por la URL de Registros, que hoy no lee filtros de la URL; sería un cambio de
  comportamiento de Registros fuera del alcance.

### 8. Tests y mocks

- `testing/metricsHandlers.ts` añade `metricsEvolution(overrides)` y handlers de `GET /api/metrics/evolution` (12
  semanas con hueco y en curso, meses desde abril, pocos datos sin veredicto, vacío y `500`), tipados con `schema.d.ts`
  y guardando los parámetros recibidos. Los handlers del resumen que ya usan los tests de app añaden el de evolución
  vacío para que una petición sin handler no rompa tests existentes.
- Unitarios para `evolutionGranularity`, `evolutionView` y `chartGeometry`; Testing Library para `MeasureTabs`,
  `ChartScrubber` (toque, teclado y arrastre con `pointer` events), `PeriodFigures` y `EvolutionSection`; test de app
  `src/app/metricsEvolution.test.tsx` (granularidad enviada según el periodo, error solo en la sección con el resumen
  visible y reintento, «Ver los N registros» → Registros con el periodo como único filtro). Fecha fija con
  `vi.setSystemTime(new Date('2026-12-10T10:00:00Z'))`, como en `21-resumen-periodo`.

## Risks / Trade-offs

- [SVG propio] → Más código que una librería, pero acotado (una línea y unas barras) y con la geometría en funciones
  puras testeadas. Si #71 necesita otra gráfica, reutiliza `chartGeometry`.
- [12 columnas en 326 px] → Cada columna mide unos 27 px, por debajo de los 44 px recomendados para tocar; por eso el
  arrastre con el dedo del diseño, y botones accesibles por teclado.
- [Registros abierto con solo el periodo] → Se pierden los filtros que el usuario tuviera puestos en Registros. Es lo
  que hace que el número del botón cuadre; los filtros se pueden volver a poner.
- [Contrato aún sin mergear] → Se sincroniza desde la rama de #70 (`npm run api:sync` con `MIC_LESSONER_DIR`) y se
  trabaja con MSW mientras el endpoint no exista.
- [Rango propio en el pasado] → La serie acaba en ese rango (lo decide el servidor), así que la banda siempre se ve.
