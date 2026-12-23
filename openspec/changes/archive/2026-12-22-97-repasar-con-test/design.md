## Context

Ver proposal.md (Why) y specs/practice/spec.md. Lo que ya existe y condiciona el diseño (leído en `origin/main`,
3ccbb43, más el change `96-apartado-tests` de la #96, aún sin implementar, sobre el que se apila esta subtarea):

- `src/app/router.tsx`: `RequireAuth` envuelve `AppLayout`, que pinta la cabecera, la barra inferior y el menú lateral;
  las rutas declaran `handle: RouteHandle` (`ownHeader`, `mobileChrome: 'hidden'`…). `mobileChrome` solo oculta la
  barra del móvil: el menú de escritorio sigue.
- `src/shared/api`: `apiClient` (openapi-fetch) con `throwOnError` → `ApiError` (`status`, `code`, `fieldErrors`);
  `dependentQueries.ts` (`meta.dependsOn`, `invalidateDependentQueries`).
- `src/shared/ui`: `Sheet` (hoja inferior con `useModalDialog`), `HighlightedText` (rangos `TextRange`), `Chip`,
  `Button`, `Icon` (`close`, `check`, `improvement`, `arrowRight`…), `motion` (`REDUCED_MOTION_QUERY`, `ENTER_MS`),
  `usePresence`, `useMediaQuery` (`DESKTOP_QUERY` = 900 px). No hay nada para el teclado del móvil; `index.html` tiene
  `viewport` sin `interactive-widget`.
- Del change `96-apartado-tests`: feature `practice` con `paths.ts` (`PRACTICE_PATH = '/tests'`, `PRACTICE_TEST_PATH =
  '/tests/repaso'`), `usePracticeSummary` (`['practice', 'summary', timeZone]`, `refetchOnMount: 'always'` en la página),
  `TestProgressBar` (N tramos con los respondidos marcados), `practiceHandlers` de MSW, y `deviceTimeZone()` en
  `src/shared/format/deviceDate.ts`.
- Contrato de la `[BE]` (change `151-repasar-con-test` de reinalx/mic-lessoner#151, design.md §1):
  - `POST /api/practice/tests {timeZone}` → `201`/`200` `PracticeTest`; `409` `NOTHING_TO_PRACTICE`;
  - `GET /api/practice/tests/{id}` → `PracticeTest`; `404` `PRACTICE_TEST_NOT_FOUND`;
  - `POST /api/practice/tests/{id}/questions/{questionId}/answers {step, response, elapsedMs}` →
    `PracticeAnswerResult {questionId, outcome, response, correction, test}`; `400` `INVALID_PRACTICE_ANSWER`; `409`
    `PRACTICE_QUESTION_UNAVAILABLE` y `PRACTICE_TEST_FINISHED`;
  - `POST /api/practice/tests/{id}/abandon` → `PracticeTest`.
  - `PracticeTest {id, status, startedAt, questions, answered, currentQuestion}`; `PracticeQuestion {id, number,
    entryType, state (PENDING | WRITE_FAILED), writtenAttempt, exercise}`; `PracticeExercise {kind (CHOOSE_CORRECT |
    FILL_GAP), sentences, mode (CHOICE | WRITE | null), parts, gaps: [{options | null}]}`; `PracticeCorrection
    {sentence, changes: TextRange[], answer, explanation}`; `outcome` `CORRECT | CORRECT_WITH_HINT | WRONG | RETRY`.
    En `WRITE`, `options` llega a `null` hasta `RETRY`; `""` es «(nada)».

## Goals / Non-Goals

**Goals:**
- Cada mesa de la página h149, a 390 px y a 1280 px, con todos sus estados.
- Ninguna regla del repaso en la SPA: qué pregunta, qué modo, si es correcto y qué viene después lo dice el servidor.
- Que una respuesta nunca se pierda ni se cuente dos veces: no se avanza sin guardarla y «Reintentar» repite la misma.

**Non-Goals:**
- La pantalla de resultado (#152): solo se deja su ruta.
- Guardar respuestas sin conexión para enviarlas después.

## Decisions

### 1. Rutas fuera del layout

En `router.tsx`, dentro de `RequireAuth` y como hermanas de `AppLayout` (sin navegación ni menú lateral, el «modo
concentrado» del diseño):

- `/tests/repaso` → `PreparePracticeTestPage`;
- `/tests/repaso/:testId` → `PracticeTestPage`;
- `/tests/repaso/:testId/resultado` → de momento `<Navigate to="/tests" replace />`; la #152 pone ahí su pantalla.

`paths.ts` gana `practiceTestPath(id)` y `practiceTestResultPath(id)`. Alternativa descartada: rutas dentro de
`AppLayout` con `mobileChrome: 'hidden'`: en escritorio seguiría el menú lateral, y el diseño lo quita.

### 2. Datos

`api/practiceTestsApi.ts` con las cuatro llamadas y los hooks:

- `useStartPracticeTest()` (mutación): `PreparePracticeTestPage` la lanza al montar, protegida con una `ref` para que el
  doble efecto de `StrictMode` no la repita (aunque el servidor devolvería el mismo repaso). Al resolver, escribe el
  repaso en caché (`['practice', 'tests', id]`) y navega con `replace` a `practiceTestPath(id)`.
- `usePracticeTest(id)` (consulta): `queryKey: ['practice', 'tests', id]`, `meta: { dependsOn: ['entries'] }` (editar o
  eliminar una entrada puede saltar preguntas), `staleTime: Infinity` (solo cambia por lo que hace la propia pantalla) y
  sin `refetchOnWindowFocus`, para no cambiar la pregunta bajo el dedo.
- `useAnswerPracticeQuestion(testId)` (mutación): al resolver, escribe `result.test` en la caché del repaso. Sin
  reintentos automáticos (`retry: 0`): el reintento lo decide el usuario.
- `useAbandonPracticeTest(testId)`.
- Las tres mutaciones invalidan `['practice', 'summary']` al terminar, para que Tests refleje el progreso al volver.

### 3. Estado de la pantalla en un reductor puro

`model/practiceSession.ts`: `practiceSessionReducer(state, event)` con el estado local de la pregunta en pantalla:

- `answering` (con lo elegido o escrito por hueco y el hueco activo), `sending` (con la petición, para repetirla),
  `unsaved` (falló el envío: misma petición, lo escrito intacto), `retry` (fallo escribiendo: «Respuesta incorrecta» con pista o solución), `hint`
  (opciones con el intento tachado), `correct` (panel verde, cuenta atrás) y `wrong` (panel rojo, «Siguiente»).
- La pregunta que se muestra es la del panel mientras está abierto; al «Siguiente» o al acabar la cuenta atrás se pasa a
  `test.currentQuestion` (o al resultado si `status` es `COMPLETED`).
- Al cargar una pregunta en `WRITE_FAILED`, el estado inicial es `retry` con `writtenAttempt`.
- `model/questionView.ts`: título («¿Cuál es correcta?», «¿Cuál suena más natural?», «Completa la frase», «Escribe lo que
  falta», «Elige lo que va en el hueco»), chip, «Hueco 2 de 2», etiqueta de «(nada)» y el título del acierto, que rota
  entre «¡Bien!», «¡Eso es!» y «¡Perfecto!» según `number`.
- Se prueban con tests unitarios, sin DOM.

### 4. Respuesta, tiempo y reintento

- `elapsedMs`: desde que la pregunta (o la pista) aparece en pantalla hasta que se envía, con `performance.now()`,
  acotado a 3 600 000 (el máximo del contrato). Un reintento reenvía la misma petición con el mismo `elapsedMs`.
- Errores: `ApiError` con `status` ≥ 500 o fallo de red → `unsaved` («No se ha guardado tu respuesta» + «Reintentar»);
  `409 PRACTICE_QUESTION_UNAVAILABLE` → `refetch` del repaso y estado `answering` de la nueva pregunta actual;
  `409 PRACTICE_TEST_FINISHED` → resultado; `400` → `unsaved` (no debería ocurrir; reintentar no lo arregla, pero no se
  pierde lo escrito y se puede salir).
- El aviso `unsaved` va encima de lo que se esté usando: del campo al escribir (`H149-EscribirErrorGuardar-movil`) y de
  las opciones o tarjetas en el resto, con el mismo componente.

### 5. Componentes

En `features/practice/components/`:

- `PracticeTestHeader`: X (móvil) o «Salir» + atajos (escritorio), «N de M» y `TestProgressBar` de la #96 ampliada con
  `current` (tramo amarillo).
- `EntryTypeChip` («Error» naranja con `close`, «Mejora» azul con `improvement`, colores de las mesas) y el chip «Con
  pista» (amarillo, icono de bombilla nuevo en `Icon.tsx`).
- `ChooseCorrectQuestion`: `role="radiogroup"`, tarjetas `role="radio"` de 92 px mínimo, Literata 19 px.
- `GapSentence`: `parts` y huecos como pastillas (vacío, activo, elegido, bien, mal, tachado) con su `aria-label`
  («Hueco por completar», «Tu respuesta, correcta: went»…).
- `GapOptions`: botones de 56 px a todo el ancho (fila de tres con `kbd` en escritorio).
- `GapWriteForm`: campo (`autoComplete="off"`, `autoCapitalize="off"`, `spellCheck={false}`, `enterKeyHint`) y
  «Comprobar»; en el móvil, fijo encima del teclado (decisión 6).
- `AnswerFeedbackPanel`: variantes `correct` (verde, cuenta atrás de 1 s con `ls-cuenta`, `role="status"`, tocar
  adelanta), `wrong` y `solution` (rojo suave, `role="alert"`, máximo 78 %, explicación con scroll y «Siguiente» fijo) y
  `retry` («Ver solución» y «Pedir pista»). Los paneles de fallo (`wrong` y `retry`) se titulan «Respuesta incorrecta»
  en todos los tipos de pregunta y en escritorio (cambio de diseño posterior a las mesas, que aún dicen «No era esa» y «No es
  así»); `solution`, «La solución». En escritorio, en su sitio bajo la frase y sin animación de
  subida.
- `UnsavedAnswerAlert`, `ExitPracticeSheet` (sobre `Sheet`; filas de 72 px con icono, «Abandonar repaso» en rojo y
  «Seguir repasando» como botón principal), `PreparingPractice` y `PrepareFailure`.
- Colores de las mesas (`#FFF6CC`, `#FFE066`, `#E7F5EC`/`#166534`, `#FDEEE6`/`#9A3412`/`#B91C1C`, `#E8EEFD`/`#1D4ED8`):
  los que no estén en `tokens.css` se añaden como tokens, no a pelo en los componentes.

### 6. Teclado del móvil

- `index.html`: `interactive-widget=resizes-content` en el `viewport`, para que Chrome de Android encoja la página al
  abrir el teclado.
- `src/shared/ui/useKeyboardInset.ts`: con `window.visualViewport` (`resize` y `scroll`) calcula lo que tapa el teclado
  (`innerHeight − visualViewport.height − visualViewport.offsetTop`) y lo deja en la variable CSS `--keyboard-inset`;
  `GapWriteForm` usa `position: fixed; bottom: var(--keyboard-inset)`. Así funciona también en Safari de iOS, que no
  encoge la página.
- La pantalla de pregunta usa `100dvh` y la frase queda arriba; el campo toma el foco al aparecer la pregunta para que el
  teclado se abra solo.
- Alternativa descartada: `scrollIntoView` al enfocar. Mueve la página y la frase puede quedar fuera.

### 7. Escritorio y atajos

`useMediaQuery(DESKTOP_QUERY)` elige la maquetación de `H149-Pregunta-escritorio`. `usePracticeShortcuts` escucha
`keydown` en la página (no dentro del campo de texto, salvo Intro): 1–3 eligen tarjeta u opción, Intro comprueba o pasa a
la siguiente, Esc abre la hoja de salir. Las acciones hechas con el teclado no animan (se pasa `instant` a los
componentes).

### 8. Movimiento

Con `motion` de `shared/ui`: pregunta nueva `translateX(16px)` → 0 en 200 ms con `cubic-bezier(.23, 1, .32, 1)`;
panel y hoja `translateY(100%)` → 0 en 280–300 ms con `cubic-bezier(.32, .72, 0, 1)`; pulsación a 0,97; la ola de
«Preparando» con un retraso de 30 ms por tramo. Con `prefers-reduced-motion`, fundido de 200 ms y la ola quieta.

### 9. Contrato y mocks

El primer commit tras el change sincroniza el contrato con `npm run api:sync` desde la rama `feat/151-repasar-con-test` de
`mic-lessoner`. Si aún no está subida, `testing/practiceTestHandlers.ts` simula el contrato de design.md §1 del change de
#151 con un repaso en memoria (preparar, responder con cada `outcome`, saltar, abandonar, errores de red y `409`) y se
sincroniza antes de pasar la PR a revisión. Las fábricas `practiceTest(overrides)` y `practiceQuestion(kind, overrides)`
sirven a los tests.

## Risks / Trade-offs

- [Las mesas aprobadas aún titulan los paneles de fallo «No era esa» y «No es así»] → Manda el cambio de diseño
  posterior: «Respuesta incorrecta» en todos; el resto de cada mesa se sigue tal cual.

- [La ruta del resultado aún no tiene pantalla] → Lleva a Tests hasta la #152, que se publica en la misma tanda.
- [`NOTHING_TO_PRACTICE` muestra el error genérico de preparación («Comprueba la conexión…»)] → Solo pasa si las cifras de
  Tests están desfasadas o todas las entradas tienen frases idénticas; «Volver a Tests» vuelve a pedir el resumen.
- [`visualViewport` cambia entre navegadores] → Se comprueba en el navegador a 390 px y, si el usuario puede, en un iPhone
  real; con la variable en 0 el formulario queda abajo, que es el comportamiento normal.
- [Las rutas fuera de `AppLayout` no muestran el indicador de clase en curso] → Es lo que pide el modo concentrado del
  diseño.
- [Esta PR va apilada sobre la #96] → Si cambia `TestProgressBar` o `paths.ts` en revisión, se rebasa.
