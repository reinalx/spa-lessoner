## Context

Ver proposal.md (Why). Lo que ya existe y condiciona el diseño (leído en `origin/main`, con #21 mergeado):

- `MetricsPage` guarda el `PeriodChoice` y `useMetricsSummary(choice)` resuelve `period` y `comparison` con
  `rangesFor(...)` y la zona del dispositivo, y pide `GET /api/metrics/summary` con `keepPreviousData` y
  `meta: { dependsOn: ['entries'] }`. `rangeLabel` da «1–10 dic». `VerdictPill` pinta un `Verdict` (`tone`, `arrow`,
  `label`) con `tones.module.css` (`better`, `worse`, `neutral`). `LoadFailure variant="inline"` ya se usa en el
  resumen.
- `22-evolucion-errores` (reinalx/spa-lessoner#22, propuesta aún sin implementar) añade debajo del resumen
  `EvolutionSection` con la cabecera de sección (`h2` + subtítulo) que esta sección reutiliza, la regla de visibilidad
  (no se pinta con el resumen vacío y la evolución sin periodos) y `useOpenEntriesInPeriod()` en `entries`, que aplica
  `{ ...NO_FILTERS, period: { preset: 'custom', from, to } }`, vacía la búsqueda y navega a Registros (`/`).
- Registros: filtros en un store en memoria (`entryFiltersStore`, `useEntryFilters().apply`), `EntryFilters.tagIds`,
  `toCriteria` → `tagId` de la petición, `TagsSection` del panel (`ChipToggle` por etiqueta), desplegable de etiquetas
  de `EntryFilterBar` (casillas, «Limpiar»), `tagsLabel` / `desktopTagsLabel` y `usePruneMissingFilters`, que quita del
  filtro los ids que no están en el catálogo. «Sin clase» ya usa un centinela (`NO_CLASS_SESSION = 'none'`).

## Goals / Non-Goals

**Goals:**
- Implementar las mesas `H71-*` con la lógica de presentación (textos, estados, anchos de barra) en una función pura
  testeada y componentes casi sin lógica.
- Usar el contrato de `73-errores-por-etiqueta` tal cual: ranking, veredictos y destacados vienen del servidor.
- Que «Sin etiqueta» sea un filtro de Registros de primera clase, visible y quitable.

**Non-Goals:**
- Recalcular en la SPA el orden, los veredictos o los destacados.
- Mover a `shared` utilidades de `metrics` o `entries`.

## Decisions

### 1. Contrato (de reinalx/mic-lessoner#73, change `73-errores-por-etiqueta`)

`GET /api/metrics/errors-by-tag?from&to&compareFrom&compareTo&timeZone`, los mismos parámetros que el resumen.

```
ErrorsByTag {
  period, comparisonPeriod: { from, to, days }
  errors: number                       // errores del periodo, cada registro una vez
  previousErrors: number | null        // null = sin datos de comparación
  tags: TagErrors[]                    // ranking, ya ordenado
  mostErrors: TagErrors[]              // ≤ 3, sin «Sin etiqueta»
  mostImproved: TagErrors[]            // ≤ 3; [] sin comparación
}
TagErrors {
  tag: { id, name } | null             // null = «Sin etiqueta»
  errors: number
  previousErrors: number | null
  trend: 'UP' | 'DOWN' | 'SAME' | 'NEW' | null
}
```

Errores `400 VALIDATION_ERROR` y `401`; la SPA nunca manda parámetros no válidos, así que cualquier fallo se trata igual
(aviso de la sección); el `401` ya lo gestiona `queryClient`. Registros usa además el parámetro nuevo `untagged=true`
de `GET /api/entries`.

### 2. Petición (`api/metricsApi.ts`, `hooks/useErrorsByTag.ts`)

- `getErrorsByTag(query)` con el mismo `MetricsQuery` que el resumen. `useMetricsSummary` devuelve también su `query`
  para no recalcular tramos ni zona, y `useErrorsByTag(query)` la usa con `queryKey ['metrics', 'errors-by-tag',
  query]`, `meta: { dependsOn: ['entries'] }` (se invalida al guardar o borrar registros, como el resumen) y
  `placeholderData: keepPreviousData` (al cambiar de periodo no vuelve al esqueleto).
- Consulta aparte: carga, error y `refetch` propios, como pide la historia.

### 3. Textos y estados (`model/errorsByTagView.ts`, puro)

`errorsByTagView(data, { periodLabel, comparisonLabel, desktop })` devuelve:

- `subtitle`: «Errores por etiqueta · 1–10 dic frente a 1–10 nov» o, con `previousErrors === null`, «Errores por
  etiqueta · 1–10 dic».
- `state`: `'ranking'` si `errors > 0`; `'noErrors'` si `errors === 0` y `previousErrors > 0` («Ningún error en este
  periodo», «En 1–10 nov apuntaste 19.»); `'noErrorsEither'` en el resto («Sin errores en este periodo»).
- `mostErrors`: puesto, nombre, «N errores»/«1 error», `aria` («1.º Tiempos verbales: 5 errores. Ver sus registros»).
- `improvements` (`null` sin comparación): nombre, `antes`, `ahora`, frase («6 errores menos», «1 error menos», «Ya no
  la fallas») y `aria` («Preposiciones: de 9 a 3 errores. Ver sus registros»); `noImprovement` «Ninguna etiqueta ha
  bajado frente a 1–10 nov.».
- `rows`: nombre (o «Sin etiqueta» con `muted`), número, ancho de barra `errors / max(errors)` (en %, 0 si el máximo es
  0), veredicto (`null` sin comparación), «antes N» y `aria` («Tiempos verbales: 5 errores, 4 en 1–10 nov. Ver sus
  registros»).
- `hint`: «Toca una para ver sus registros.» / «Haz clic en una para ver sus registros.» (escritorio), precedida de «Aún
  no hay un periodo anterior para comparar.» sin comparación.
- `target` de cada fila y destacado: `{ tagIds: [id] }` o `{ tagIds: [NO_TAG] }`, para abrir Registros (§6).

Veredictos: `UP` → `{ tone: 'worse', arrow: '↑', label: 'Sube' }`, `DOWN` → `better`, `↓`, «Baja»; `SAME` → `neutral`,
`=`, «Estable»; `NEW` → `{ tone: 'new', label: 'Nueva' }` sin flecha. Se amplía `Verdict` (`arrow` opcional, tono
`new`) y `tones.module.css` con `.new` (amarillo del diseño), sin cambiar cómo pinta el resumen. Separar los textos
deja los estados límite en tests unitarios rápidos.

### 4. Componentes (`components/`)

| Componente | Mesa | Qué hace |
|---|---|---|
| `ErrorsByTagSection` | `H71-PorTipo-movil`, `H71-PorTipo-escritorio` | Cabecera de sección (la de #22) y el estado: esqueleto, aviso, tarjeta sin errores o los tres bloques. |
| `MostErrorsCard` | tarjeta oscura de las dos mesas | `h3` «Dónde más fallo» con punto amarillo; filas enlace con puesto (el 1.º sobre amarillo), nombre, número y unidad. |
| `ImprovementsCard` | tarjeta «Lo que he mejorado» | `h3` con punto verde; filas enlace o la frase de ninguna mejora. |
| `TagRanking` | «Todas las etiquetas» | Pista, filas `TagRankingRow`; en el móvil 6 y «Ver las N etiquetas» / «Ver menos» (`aria-expanded`, resto con fundido de 200 ms, flecha que gira); en escritorio todas en rejilla de tabla. |
| `TagRankingRow` | fila del ranking | Nombre, barra (`transform: scaleX`, como las barras de #65), número, `VerdictPill` y «antes N», flecha; fondo al pulsar y, en escritorio, al pasar el ratón. |
| `NoErrorsCard` | `H71-PorTipoSinErrores-movil` | Tarjeta oscura con check amarillo y una o dos líneas. |
| `ErrorsByTagSkeleton` | `H71-PorTipoCargando-movil` | Forma de las dos tarjetas, `role="status"` «Cargando los errores por tipo». |

- Sin comparación (`H71-PorTipoSinAnterior-movil`): sin `ImprovementsCard` ni columna de veredicto.
- Error (`H71-PorTipoFallo-movil`): `LoadFailure variant="inline"` con «No se han podido cargar tus errores por tipo.»
  y «Reintentar» → `refetch()`.
- Escritorio (`useMediaQuery(DESKTOP_QUERY)`): columna izquierda de 360 px con las dos tarjetas y el ranking a la
  derecha; en el móvil, apilado. El movimiento (fundido del resto, giro de la flecha, presión) respeta el movimiento
  reducido, como el resto de Métricas.
- Cada fila es un `Link` a Registros cuyo `onClick` aplica antes los filtros (§6): es navegación, así que se anuncia
  como enlace, como en el diseño.

### 5. Composición en `MetricsPage`

`ErrorsByTagSection` va debajo de `EvolutionSection` y se pinta con la misma condición que ella (#22): sin nada apuntado
solo queda el estado vacío de Métricas. Recibe `useErrorsByTag(query)`, las etiquetas de los tramos (`rangeLabel` del
`period` y del `comparisonPeriod` de la respuesta, como el resumen) y la función para abrir Registros.

### 6. Abrir Registros y «Sin etiqueta» (`entries`)

- Se amplía el hook de #22: `useOpenEntriesInPeriod()` → `(range, extra?: { type?: EntryType; tagIds?: string[] })`.
  Aplica `{ ...NO_FILTERS, period: { preset: 'custom', from, to }, type, tagIds }`, vacía la búsqueda y navega a `/`.
  Con `extra` vacío se comporta como en #22. Se exporta `NO_TAG` desde `entries/index.ts`.
- `NO_TAG = 'none'` es un id más de `EntryFilters.tagIds`, como `NO_CLASS_SESSION` en la clase: así «Sin etiqueta»
  entra sin más en el chip activo, en el recuento del filtro, en «Quitar filtro» y en «Limpiar». Alternativa
  descartada: un campo `untagged` aparte en `EntryFilters`, que obligaría a tocar `activeFilters`, `withoutFilter`, el
  número del chip y los dos selectores para tratarlo como etiqueta.
- `toCriteria`: `tagId` con los ids sin `NO_TAG` y `untagged: true` si está `NO_TAG`. `EntryListCriteria` añade
  `untagged`.
- `TagsSection` (panel) y el desplegable de `EntryFilterBar` añaden «Sin etiqueta» detrás del catálogo.
- `tagsLabel` y `desktopTagsLabel`: «Sin etiqueta» como nombre de `NO_TAG`, detrás de las del catálogo.
- `usePruneMissingFilters` conserva `NO_TAG`.

### 7. Tests y mocks

- `testing/metricsHandlers.ts`: `errorsByTag(overrides)` con los datos del diseño (10 filas, 1–10 dic frente a 1–10 nov)
  y variantes sin comparación, sin errores en el periodo, sin errores en ninguno y `500`, tipadas con `schema.d.ts` y
  guardando los parámetros recibidos. Los handlers por defecto de Métricas que ya usan los tests de app añaden uno
  vacío de errores por etiqueta, para que una petición sin handler no rompa los tests existentes.
- Unitarios de `errorsByTagView` y de `toCriteria` / etiquetas con `NO_TAG`; Testing Library para `TagRanking`
  (desplegar y plegar), `ImprovementsCard`, `NoErrorsCard` y `ErrorsByTagSection` (estados); test de app
  `src/app/metricsErrorsByTag.test.tsx` (parámetros iguales a los del resumen, error solo en la sección y reintento,
  tocar una etiqueta y «Sin etiqueta» → Registros con sus filtros y `untagged=true`).

## Risks / Trade-offs

- [Depende de #22, aún sin implementar] → la rama se apila sobre la de #22. Si #22 cambia su hook o su cabecera al
  implementarse, se adapta aquí; si #22 se retrasa mucho, la sección puede ir debajo del resumen con la cabecera
  extraída a `components/SectionHeader.tsx` y el hook creado aquí con la firma de §6.
- [Registros pierde los filtros que tenía] → es lo acordado en #22 para que el número cuadre; aquí, además, la etiqueta
  y el tipo.
- [Errores solo con etiquetas eliminadas] → cuentan en el total pero en ninguna fila (decisión del backend); con
  `errors > 0` y ranking vacío, la sección muestra solo las tarjetas que tengan filas. Es un caso muy raro.
- [«Sin etiqueta» sin mesa propia en Registros] → se pinta con el mismo chip y la misma casilla que las etiquetas, al
  final de la lista.
