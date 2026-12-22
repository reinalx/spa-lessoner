## Context

Ver proposal.md (Why) y specs/. Lo que condiciona el diseño (código leído en `origin/main`, 3ccbb43, más los changes
`96-apartado-tests` y `97-repasar-con-test`, aún sin implementar, sobre los que se apila esta subtarea):

- La #97 deja las rutas del repaso fuera de `AppLayout`, `practiceTestResultPath(id)` con un `<Navigate>` a Tests,
  `PracticeTestPage` (navega al resultado al terminar), `ExitPracticeSheet` y las mutaciones que invalidan `['practice',
  'summary']`. La #96, `usePracticeSummary`, el formato del día del siguiente repaso (`practiceTexts.ts`), `deviceTimeZone()`
  y `todayIn()`, y los iconos de Tests.
- El detalle de una entrada es `/entradas/:id`, hija de «Registros». `EntryDetailRoute` y `EntryDetailContent` siempre
  cierran con `navigate('/')`, y pasar a la entrada anterior o siguiente sustituye la ruta: abierto desde el resultado, hoy
  no se volvería a él.
- `settings/model/origin.ts` ya resuelve «volver a donde se estaba» con una marca en el estado de la navegación y
  `navigate(-1)`.
- `createQueryClient` no reintenta los errores 4xx. `HighlightedText` pinta rangos; `motion.unfold` despliega con altura
  animada; `REDUCED_MOTION_QUERY`, `useMediaQuery` y `DESKTOP_QUERY` (900 px) están en `shared/ui`.
- Contrato de la `[BE]` (change `154-resultado-repaso` de reinalx/mic-lessoner#154, design.md §1): `GET
  /api/practice/tests/{id}/result` → `PracticeTestResult {id, status (COMPLETED | ABANDONED), finishedAt, questions,
  answered, correct, correctWithHint, wrong, scorePercentage, perfect, elapsedMs, answers}`, con `PracticeTestAnswer
  {questionId, entryId | null, entryType, grade (CORRECT | CORRECT_WITH_HINT | WRONG), response: string[], sentence, changes:
  TextRange[], mastered, restarted}`; `404` `PRACTICE_TEST_NOT_FOUND` o `PRACTICE_RESULT_NOT_FOUND`.

## Goals / Non-Goals

**Goals:**
- Cada mesa de la página h152, a 390 px y a 1280 px, con la celebración a sus tiempos exactos.
- Una pantalla que la #155 pueda abrir desde el historial sin cambios.
- Ninguna regla en la SPA: solo qué texto corresponde a cada porcentaje.

**Non-Goals:**
- El caso de un resultado antiguo con otro repaso a medias (#155). «Empezar otro repaso» lleva a `/tests/repaso`, que ya
  continúa el que haya.

## Decisions

### 1. Datos

- `usePracticeResult(id)`: `queryKey: ['practice', 'results', id]`, `meta: { dependsOn: ['entries'] }` (al eliminar o
  restaurar una entrada cambia `entryId`). Cualquier `404` → `<Navigate to={PRACTICE_PATH} replace />`.
- Siguiente paso: `usePracticeSummary` con `refetchOnMount: 'always'`, y sus cifras solo se pintan con
  `isFetchedAfterMount`: la consulta conserva los datos anteriores, que son de antes del repaso.
- Alternativa descartada: que el resultado traiga lo que queda para hoy. Duplicaría el resumen de la #148 y quedaría
  desfasado al abrir un resultado antiguo.

### 2. Llegar al resultado

`PracticeTestPage` navega con `replace` en todos los casos. Solo cuando la respuesta de la última pregunta trae
`COMPLETED` añade el estado `{ justFinished: true }`; no lo hacen abandonar, un `409` `PRACTICE_TEST_FINISHED` ni abrir la
URL de un repaso ya terminado. `ExitPracticeSheet` mira `answered` en la respuesta de `abandon`: con 0, va a
`PRACTICE_PATH`. El `404` del servidor cubre los demás caminos.

### 3. Celebrar una sola vez

`PracticeResultPage` lee `justFinished` al montarse (`useState` con inicializador) y lo borra del historial con `navigate`
y `replace`. Lo leído dura mientras la página siga montada (también si la carga falla y se reintenta), y ya no está al
recargar ni al volver desde el detalle.

Alternativas descartadas: guardarlo en `sessionStorage` (hay que limpiarlo y distinguir repasos) y deducirlo de
`finishedAt` (dependería del reloj del móvil).

### 4. Grupos desplegados

Los grupos abiertos van también en el estado de la entrada del historial (`openGroups`), actualizados con `replace`. Así
`navigate(-1)` desde el detalle recupera la pantalla como estaba, sin estado global.

### 5. Volver del detalle

`entries` exporta `entryDetailFromResult` (la marca de origen, con el mismo patrón que `settings/model/origin.ts`). Las
preguntas enlazan con `<Link to={entryDetailPath(id)} state={…}>`. En `EntryDetailRoute` y `EntryDetailContent`, `close`
usa `navigate(-1)` si está la marca y, si no, lo de ahora; pasar a la anterior o siguiente (que ya sustituye la ruta)
conserva el estado. Eliminar no cambia: `useDeleteEntry` deja «Registros» con «Deshacer».

Alternativa descartada: una ruta del detalle colgada del resultado. El panel de escritorio está pensado para la vista
dividida con el listado, y habría que rehacerlo.

### 6. Modelo puro

`model/practiceResultView.ts`, con tests unitarios y sin DOM:

- `resultMessage(result)` y `resultDetail(result)`: la tabla de la spec, con `perfect` primero, y los textos del incompleto
  con sus singulares («Has acertado la única que respondiste.», «La que falta sigue para repasar.»).
- `resultSegments(result)`: el `grade` de cada respuesta y, detrás, `questions − answered` tramos sin responder.
- `answerGroups(result)`: Falladas, Con pista y Acertadas, sin los vacíos.
- `resultLegend(result)`, `formatElapsed(ms)`, `responseText(response)` y `resultDay(finishedAt, timeZone, today)`.

### 7. Componentes

En `features/practice/components/result/`:

- `ResultCard` (blanca) y `PerfectCard` (amarilla), con `ResultBar` y `ResultLegend`. La barra va con `aria-hidden`: la
  leyenda dice lo mismo. El porcentaje lleva el nombre accesible «85 % de aciertos».
- `AnswerGroups`: botones con `aria-expanded` de al menos 60 px y listas con `motion.unfold`; `AnswerRow` es un enlace o,
  sin `entryId`, un bloque sin flecha.
- `Achievements`, `NextStep` (tarjeta en el móvil, dentro de la banda en escritorio), `ResultSkeleton` y `ResultFailure`.
- Al montarse, el foco va al título del resultado (`tabIndex={-1}`): el lector de pantalla lo anuncia y un Intro que venga
  de la última pregunta no cae en ningún botón.
- Colores de las mesas con los tokens que ya existen (`--color-marker`, `--color-success-bg`, `--color-error-bg`…); los que
  falten, como el rojo suave de los tramos (`#F4B8A0`), se añaden a `tokens.css`. Iconos nuevos en `Icon.tsx`: volver a
  empezar y los que no hayan añadido la #96 y la #97 (trofeo, bombilla, calendario).

### 8. Escritorio sin mesa: incompleto, cargando y error

`H152-Resultado-escritorio` no tiene estos tres estados. Se derivan de `H152-Resultado-movil`, con los mismos textos,
colores y acciones:

- **Incompleto**: el chip, dentro de la banda, encima del mensaje.
- **Cargando**: la cabecera, un bloque con la forma de la banda y dos con la de las columnas.
- **Error**: el mismo bloque, centrado, con los botones a 360 px como máximo.

### 9. Celebración

`PerfectCard` recibe `celebrate`; sin él no lleva ninguna animación. Con CSS y los valores exactos de las mesas:

| Pieza | Animación |
|---|---|
| Tarjeta | fundido y 6 px, 260 ms, `cubic-bezier(.23, 1, .32, 1)` |
| Tramos | de opacidad .25 y `scaleY(.4)` a 1, 150 ms; el tramo *i* empieza a los 120 + 25·*i* ms |
| 100 % | escala 1 → 1,09 → 0,985 → 1, 420 ms, desde los 640 ms |
| Confeti | 40 piezas de 8 px de alto, 1 500 ms cada una, desde 640–760 ms; suben 110–280 px, caen 120–340 px y giran |

- `model/confetti.ts` genera las 40 piezas con la fórmula de `H152-BarraConfeti` (determinista: siempre igual y con test).
  Dos elementos por pieza, porque el movimiento lateral y el vertical llevan curvas distintas.
- El confeti va con `aria-hidden` y `pointer-events: none`, por debajo de los textos de la tarjeta; la página usa
  `overflow-x: clip`, y las piezas se desmontan a los 2,3 s para no alargar el scroll.
- Con movimiento reducido, el confeti no se monta.
- Sin librerías: son 40 elementos que solo animan `transform` y `opacity`.

### 10. Contrato y mocks

El primer commit tras el change sincroniza el contrato con `npm run api:sync` desde la rama `feat/154-resultado-repaso`. Si
aún no está subida, `testing/practiceTestHandlers.ts` (#97) gana el resultado del repaso en memoria y la fábrica
`practiceResult(overrides)` sobre el contrato de la #154, y se sincroniza antes de pasar la PR a revisión.

## Risks / Trade-offs

- [Las mesas muestran tantas «vuelven a empezar» como fallos, y el siguiente repaso de ejemplo es «jueves 18»] → Son datos
  de ejemplo: manda la versión 2 de la propuesta funcional y el calendario real.
- [La propuesta funcional habla de «un destello suave» con movimiento reducido y el diseño, de un fundido] → Se sigue el
  diseño, que es posterior.
- [Cerrar el detalle con `navigate(-1)` depende del historial] → Solo se usa con la marca, que siempre deja el resultado
  justo detrás, porque pasar de una entrada a otra sustituye la ruta.
- [Este change modifica requisitos de `97-repasar-con-test`, que aún no está archivado] → Se archiva después; si la #97 los
  cambia en revisión, se actualizan aquí.
- [Escritorio incompleto, cargando y error sin mesa] → Decisión 8; se enseñan al usuario en la PR.
