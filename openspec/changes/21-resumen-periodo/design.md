## Context

Ver proposal.md (Why). Lo que ya existe y condiciona el diseño:

- `/metricas` pinta `PlaceholderPage` (`src/app/router.tsx`) y `src/features/metrics` solo tiene `.gitkeep`.
- El layout muestra la banda de clase en curso (`ClassSessionIndicator` → `ActiveClassSession`, con el aviso de clase
  olvidada) en todas las secciones; una ruta la deja solo en escritorio con `sessionIndicator: 'desktop'`.
- `entries/model/entryFilters.ts` ya calcula días de calendario en la zona del dispositivo (`Intl.DateTimeFormat`
  `en-CA`, fechas UTC para sumar días), pero es interno de `entries`. `shared/format/dayMonth` formatea «10 dic».
- UI base: `Sheet` (hoja en móvil, diálogo centrado desde 900 px), `EmptyState`, `LoadFailure`, `Skeleton`,
  `motion`. `SegmentedControl` no tiene pastilla deslizante ni admite «ninguno marcado».
- Datos con TanStack Query; `meta: { dependsOn: ['entries'] }` refresca lo derivado de entradas
  (`src/features/README.md`). `staleTime` por defecto 0, así que volver a Métricas vuelve a pedir el resumen (p. ej.
  tras terminar una clase).

## Goals / Non-Goals

**Goals:**
- Implementar el diseño aprobado con la lógica de periodos y textos en funciones puras testeadas.
- Usar el contrato de `67-resumen-periodo` tal cual, sin recalcular en la SPA lo que el servidor ya juzga.

**Non-Goals:**
- Refactorizar las utilidades de fechas de `entries` y `class-sessions` a `shared`.
- Guardar el periodo en la URL o entre visitas.

## Decisions

### 1. Contrato (de reinalx/mic-lessoner#67, change `67-resumen-periodo`)

`GET /api/metrics/summary?from&to&compareFrom&compareTo&timeZone` (todos obligatorios; fechas `YYYY-MM-DD`, zona IANA
del dispositivo). Respuesta `MetricsSummary`:

```
period, comparisonPeriod: { from, to, days }
sameLength: boolean
current:  { errors, improvements, classes, errorsPerClass: number|null, errorsPerImprovement: number|null }
previous: igual que current | null          // null = la comparación no tiene datos
changes:  { errorsPerClass: Change|null, errorsPerImprovement: Change|null,
            errors: Change, improvements: Change, classes: Change } | null
Change:   { difference: number, trend: 'BETTER'|'WORSE'|'SAME'|null }   // null = no se juzga
```

Errores: `400 VALIDATION_ERROR` (campo en `errors`) y `401`. La SPA nunca manda tramos al revés (la hoja lo impide),
así que cualquier fallo se trata igual: «No se han podido cargar las métricas.» con «Reintentar»; el `401` lo gestiona
ya `queryClient` (sesión caducada).

- La SPA no decide qué se juzga: pinta `trend` (veredicto y tono) y, si es `null`, usa el signo de `difference` para
  «más / menos / igual» en tono neutro. Así la regla de «errores sin juzgar si los tramos no duran lo mismo» vive solo
  en el servidor.
- Los valores de media y proporción llegan ya redondeados a un decimal; la SPA solo les pone coma decimal.

### 2. Periodos (`model/periods.ts`, puro)

- `todayIn(timeZone, now)` → `'YYYY-MM-DD'` y aritmética de días sobre fechas UTC (mismo enfoque que `entryFilters`,
  copiado y no importado porque es interno de `entries`).
- `type PeriodChoice = { kind: 'preset', preset: 'week' | 'month' | 'threeMonths' | 'year' } | { kind: 'custom',
  period: DayRange, comparison: DayRange, comparisonEdited: boolean }`.
- `presetRanges(preset, today)` → `{ period, comparison }` con las reglas de la spec. Los meses se suman con recorte al
  último día (31 mar → 28 feb). 3 meses: `period = [hoy − 3 meses, hoy]`, `comparison = [hoy − 6 meses, period.from −
  1 día]`.
- `automaticComparison(period)` → `[from − N, from − 1]` con `N = days(period)`.
- `days(range)`, `isOrdered(range)`.
- Decisión: la SPA calcula los tramos y manda siempre los cuatro días (ver design de `67-resumen-periodo` §1). Es lo
  que permite pintar «1–10 dic frente a 1–10 nov» y la comparación automática de la hoja antes de pedir datos.

### 3. Textos (`model/rangeLabel.ts` y `model/summaryView.ts`, puros)

- `rangeLabel(range, today)`: mismo mes «1–10 dic»; meses distintos «30 nov – 3 dic»; si el tramo no es del año de hoy,
  el año al final «1 ene – 10 dic 2025»; si cruza años, «20 dic 2025 – 5 ene». Sobre `dayMonth`.
- `summaryView(summary, comparisonLabel)` → todo lo que pinta la pantalla: valor de la media o «Sin clases», veredicto
  (`↓ A mejor`, `↑ A repasar`, `= Igual`), frase, posiciones de la barra «antes / ahora» (escala hasta el mayor × 1,15,
  mínimo 4 %), proporción («—» sin mejoras, «· antes 6,7»), las tres tarjetas («antes N» o «sin comparar», etiqueta de
  diferencia y tono `better | worse | neutral`) y `isEmpty` (`errors + improvements + classes == 0`). Número con
  `Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })`.
- Separar la vista de los componentes deja los casos (sin comparación, sin clases, sin mejoras, tramos distintos) en
  tests unitarios rápidos y los componentes casi sin lógica.

### 4. Datos (`api/metricsApi.ts`, `hooks/useMetricsSummary.ts`)

- `getMetricsSummary(params)` con `apiClient.GET('/metrics/summary', …)`; los errores llegan como `ApiError`.
- `useMetricsSummary(choice)`: resuelve los tramos con `todayIn(deviceTimeZone(), new Date())`, `queryKey
  ['metrics', 'summary', from, to, compareFrom, compareTo, timeZone]`, `meta: { dependsOn: ['entries'] }` y
  `placeholderData: keepPreviousData`, para que al cambiar de atajo se mantengan los valores y las barras se muevan en
  lugar de volver al esqueleto (el esqueleto solo con `isPending`, como dice el README).
- El estado del periodo es local de la página (`useState`, «Mes» por defecto): al volver a entrar sale «Mes».

### 5. Componentes (`components/`, `pages/MetricsPage.tsx`)

| Componente | Mesa de trabajo | Notas |
| --- | --- | --- |
| `MetricsPage` | `H65-Metricas-movil`, `H65-Metricas-escritorio` | Estados `datos`, `sinAnterior`, `sinClases`, `cargando` (`H65-Cargando-movil`), `vacio` (`H65-Vacia-movil`), `error` (`H65-Error-movil`). En escritorio, cabecera con título, selector y «Elegir fechas»; dos columnas a la misma altura. |
| `PeriodSwitch` | selector de las dos mesas | `radiogroup` propio: pastilla oscura con `transform` y texto blanco con `clip-path: inset(…)` en una capa superpuesta (320 ms, `cubic-bezier(0.23,1,0.32,1)`); flechas del teclado; `value` puede ser `null` (rango propio) y entonces la pastilla se oculta. No se reutiliza `SegmentedControl`, que tiene otro aspecto y lo usan los filtros. |
| `RangeLine` | línea bajo el selector | Móvil: botón de toda la línea con «Cambiar»; escritorio: texto + botón «Elegir fechas» en la cabecera. |
| `AverageCard` | tarjeta oscura | 88 px en móvil y 128 px en escritorio; «Sin clases» en gris (`H65-SinClases-movil`); barra con `transform` y `scaleX`. |
| `RatioCard` | «Errores frente a mejoras» | Barra naranja / azul con `scaleX` (no gráfico circular). |
| `TotalCards` | Errores, Mejoras, Clases | «sin comparar» en `H65-SinAnterior-movil`. |
| `MetricsSkeleton` | `H65-Cargando-movil` | Con la tarjeta oscura. |
| `DateRangeSheet` | `H65-Fechas-movil` (`auto`), `H65-FechasDistinta-movil`, `H65-FechasError-movil`, `H65-Fechas-escritorio` | Sobre `Sheet`; `<input type="date" max={hoy}>`; estado local hasta «Ver métricas». |

- Movimiento según el diseño: entrada única de las tarjetas (300 ms, ease-out fuerte, 60 y 110 ms de retardo),
  pulsación `scale(0.97)`, transiciones de barras y pastilla; con `prefers-reduced-motion`, solo fundidos. Se reutilizan
  los tokens y `motion` de `shared/ui`.

### 6. Composición con otras features

- Clase en curso: `class-sessions` exporta `ActiveClassNotice({ detail })`, que reutiliza `ActiveClassSession` (con su
  aviso de clase olvidada) y sustituye la línea de recuento de `ActiveClassBanner` por `detail`. `MetricsPage` lo pinta
  solo en móvil con «Entra en la media cuando la termines», y la ruta `metricas` pasa a `sessionIndicator: 'desktop'`
  para no duplicar la banda (`H65-EnCurso-movil`). Alternativa descartada: dejar la banda general, que no explica por
  qué la clase no cuenta en la media.
- Estado vacío: como `EntriesPage`, `MetricsPage` recibe `emptyAction` desde el router: `<EntryAction variant="inline"
  label="Registrar un error" />`. `AddEntryButton` y `EntryAction` ganan un `label` opcional para el botón en línea
  (por defecto, «Añadir entrada»).
- `metrics/index.ts` exporta `MetricsPage` y `metricsHandlers` (como hacen las demás features con sus handlers).
- `PlaceholderPage` deja de usarse (Métricas era la única sección provisional): se borran el componente, su CSS y
  `notAvailable.test.tsx`. Los tests de app que usaban `/metricas` como sección cualquiera (`activeClass`,
  `addEntryAnywhere`) pasan a activar `metricsHandlers` o a otra sección según lo que comprueben.

### 7. Tests y mocks

- `testing/metricsHandlers.ts`: handlers de MSW tipados con `schema.d.ts` (resumen con datos, sin comparación, sin
  clases, vacío, tramos distintos y `500`) que los tests activan con `server.use(...)`, como los de otras features. El
  handler guarda los parámetros recibidos para comprobar los tramos enviados.
- Unitarios para `periods` (con la zona pasada explícitamente), `rangeLabel` y `summaryView`; Testing Library para
  `PeriodSwitch`, `DateRangeSheet` y `MetricsPage`; test de app `src/app/periodMetrics.test.tsx` (ruta, clase en curso,
  estado vacío con registro de entrada y refresco). La fecha se fija con
  `vi.setSystemTime(new Date('2026-12-10T10:00:00Z'))`, una hora que es 10 de diciembre en cualquier zona europea o
  americana del entorno de tests.

## Risks / Trade-offs

- [El 31 de marzo «Mes» compara 31 días con 28, y en años bisiestos «Año» puede diferir en un día] → Se aplica la regla
  general acordada: el servidor devuelve `sameLength: false` y el total de errores no se juzga (la media y la
  proporción sí). En la pantalla principal no hay aviso aparte, solo la etiqueta neutra; el aviso explícito está en la
  hoja. Si el usuario prefiere otro criterio para fin de mes, es un cambio solo en `presetRanges`.
- [La fecha de hoy es la del dispositivo] → Es la misma referencia que usan los filtros de entradas.
- [Contrato aún sin mergear] → Se sincroniza desde la rama de #67 (`npm run api:sync` con `MIC_LESSONER_DIR`) y se
  trabaja con MSW mientras el endpoint no exista.
- [Utilidades de fechas triplicadas (`entries`, `class-sessions`, `metrics`)] → Aceptado para no tocar otras features;
  candidata a una tarea de limpieza.
