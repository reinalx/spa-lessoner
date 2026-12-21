## 1. Contrato y base

- [x] 1.1 Rama `feat/97-repasar-con-test` apilada sobre `feat/96-apartado-tests` (PR draft contra esa rama, con
  `Closes #97` y «PR apilada sobre #<PR de la #96>»).
- [x] 1.2 `npm run api:sync` con `mic-lessoner` en la rama `feat/151-repasar-con-test` y commit de `openapi.yml` y
  `schema.d.ts`. Verificar que `schema.d.ts` tiene `/practice/tests`, `/practice/tests/{id}`,
  `/practice/tests/{id}/questions/{questionId}/answers`, `/practice/tests/{id}/abandon` y `PracticeAnswerResult`. Si la
  rama aún no tiene la spec, seguir con los mocks (1.3) y hacer este paso antes de pasar la PR a revisión (design.md §9).
- [x] 1.3 `testing/practiceTestHandlers.ts` con el repaso en memoria y las fábricas `practiceTest` y `practiceQuestion`
  (design.md §9), y `paths.ts` con `practiceTestPath` y `practiceTestResultPath`.
- [x] 1.4 `api/practiceTestsApi.ts`, `useStartPracticeTest`, `usePracticeTest`, `useAnswerPracticeQuestion` y
  `useAbandonPracticeTest` (design.md §2). Verificar con tests (MSW): `POST` con la zona del dispositivo; el resultado de
  una respuesta actualiza la caché del repaso; responder y abandonar invalidan el resumen; editar una entrada vuelve a
  pedir el repaso; sin reintentos automáticos.

## 2. Modelo

- [x] 2.1 `model/practiceSession.ts` (design.md §3). Verificar con tests unitarios: elegir, dos huecos en orden, escribir,
  `sending` → `correct`/`wrong`/`retry`/`unsaved`, `unsaved` conserva lo escrito y repite la misma petición, `retry` →
  `hint` → `correct`, `retry` → `SOLUTION` → `wrong`, avance a `test.currentQuestion` o al resultado con `COMPLETED`,
  arranque en `retry` con una pregunta `WRITE_FAILED`.
- [x] 2.2 `model/questionView.ts`. Verificar con tests: los cinco títulos, «Hueco 2 de 2», «(nada)» para `""`, el título
  del acierto que rota, «Respuesta incorrecta» en los fallos y `elapsedMs` acotado a 3 600 000.

## 3. Preparar

- [x] 3.1 `PreparingPractice`, `PrepareFailure` y `PreparePracticeTestPage`, y rutas del repaso fuera de `AppLayout`
  (design.md §1), con el resultado redirigiendo a Tests. Según `H149-Preparando-movil` (`preparando`) y
  `H149-PreparandoError-movil`. Verificar con tests: una sola petición aunque el efecto se monte dos veces; `replace` a
  `/tests/repaso/<id>`; error y «Reintentar»; «Volver a Tests»; atrás desde la pregunta vuelve a Tests.

## 4. Pregunta

- [x] 4.1 `PracticeTestHeader` (con `TestProgressBar` de la #96 ampliada con `current`) y `EntryTypeChip`, según la
  cabecera de `H149-Elegir-movil`. Verificar con tests: «3 de 20», tramos negros, amarillo y grises, `aria-valuenow`, y
  19 tramos tras una pregunta saltada.
- [x] 4.2 `ChooseCorrectQuestion` según `H149-Elegir-movil` (`pregunta`) y `H149-ElegirMejora-movil`. Verificar con tests:
  títulos de error y mejora, radiogroup, respuesta enviada al tocar y tarjetas verde, roja y atenuada tras corregir.
- [x] 4.3 `GapSentence` y `GapOptions` según `H149-Opciones-movil` (`pregunta`) y `H149-OpcionesDosHuecos-movil`.
  Verificar con tests: pastilla en su sitio, «(nada)», dos huecos en orden y una sola petición con las dos opciones.
- [x] 4.4 `useKeyboardInset` en `src/shared/ui`, `interactive-widget=resizes-content` en `index.html` y `GapWriteForm`
  según `H149-Escribir-movil` (`escribiendo`) (design.md §6). Verificar con tests: lo escrito aparece en el hueco, Intro y
  «Comprobar» envían, vacío no envía, dos huecos en orden; y que `--keyboard-inset` sigue a un `visualViewport` simulado.

## 5. Corrección

- [x] 5.1 `AnswerFeedbackPanel` en `correct` según `H149-ElegirAcierto-movil` y `H149-OpcionesAcierto-movil`. Verificar con
  tests (temporizadores falsos): frase con el cambio resaltado (`HighlightedText`), avance a 1 s y al tocar.
- [x] 5.2 `wrong` y `solution` según `H149-ElegirFallo-movil`, `H149-OpcionesFallo-movil`, `H149-EscribirSolucion-movil` y
  sus variantes largas (`H149-ElegirFalloLargo-movil`, `H149-OpcionesFalloLargo-movil`,
  `H149-EscribirSolucionLarga-movil`), con el título «Respuesta incorrecta» (o «La solución»). Verificar con tests:
  «Lo correcto», explicación o sin ella, «Siguiente» visible con explicación larga y que no avanza solo.
- [x] 5.3 `retry` y la pista según `H149-EscribirFallo-movil` y `H149-EscribirPista-movil`, con el título «Respuesta
  incorrecta». Verificar con tests: intento en rojo, «Pedir pista» con chip «Con pista», intento tachado, nota y opciones,
  `HINT` enviado; «Ver solución» envía `SOLUTION`; al volver a una pregunta `WRITE_FAILED` se ve el panel directamente.
- [x] 5.4 `UnsavedAnswerAlert` y manejo de errores (design.md §4) según `H149-EscribirErrorGuardar-movil`. Verificar con
  tests: sin red, aviso con lo escrito intacto y «Reintentar» que envía lo mismo y muestra la corrección; `409
  PRACTICE_QUESTION_UNAVAILABLE` vuelve a pedir el repaso sin aviso; `409 PRACTICE_TEST_FINISHED` va al resultado.

## 6. Salir, terminar y página

- [x] 6.1 `ExitPracticeSheet` según `H149-Salir-movil`. Verificar con tests: textos con N, M y K; «Seguir más tarde» va a
  Tests sin petición; «Abandonar repaso» envía `abandon` y abre el resultado; «Seguir repasando» cierra.
- [x] 6.2 `PracticeTestPage` uniendo todo: carga, `404` → Tests, repaso terminado o abandonado → resultado, última
  pregunta → resultado tras la corrección. Verificar con `PracticeTestPage.test.tsx` un repaso completo contra los mocks
  (elegir, opciones, dos huecos, escribir con pista y con solución) y «Continuar» a mitad.
- [x] 6.3 Escritorio según `H149-Pregunta-escritorio`, `H149-PreguntaEscribir-escritorio` y
  `H149-PreguntaFallo-escritorio` (título «Respuesta incorrecta») y `usePracticeShortcuts` (design.md §7). Verificar con
  tests: 1–3 eligen, Intro comprueba y sigue, Esc abre la hoja, y los atajos no actúan mientras se escribe (salvo Intro).

## 7. Movimiento y comprobación visual

- [x] 7.1 Movimiento de design.md §8 con `motion` de `shared/ui`. Verificar con un test que con movimiento reducido no hay
  transformaciones.
- [x] 7.2 Comprobar en el navegador, contra los mocks o el backend local, cada mesa de la página h149: a 390 px todas las
  variantes de Elegir, Opciones, Escribir (con el teclado abierto), Salir y Preparando, y a 1280 px las tres de
  escritorio; los paneles de fallo con «Respuesta incorrecta».

## 8. Cierre

- [x] 8.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de hecho
  de #97 marcado.
