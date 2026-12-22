## 1. Contrato y base

- [x] 1.1 Rama `feat/98-resultado-repaso` apilada sobre `feat/97-repasar-con-test` (PR draft contra esa rama, con
  `Closes #98` y «PR apilada sobre #<PR de la #97>»). Verificar con `gh pr view` que la base es la rama de la #97.
- [x] 1.2 `npm run api:sync` con `mic-lessoner` en la rama `feat/154-resultado-repaso` y commit de `openapi.yml` y
  `schema.d.ts`. Verificar que `schema.d.ts` tiene `/practice/tests/{id}/result` y `PracticeTestResult`. Si la rama aún no
  tiene la spec, seguir con los mocks (1.3) y hacer este paso antes de pasar la PR a revisión (design.md §10).
- [x] 1.3 Resultado en `testing/practiceTestHandlers.ts` y fábrica `practiceResult`; `usePracticeResult` (design.md §1).
  Verificar con tests (MSW): pide el resultado del repaso, y eliminar una entrada lo vuelve a pedir.

## 2. Modelo

- [x] 2.1 `model/practiceResultView.ts` (design.md §6). Verificar con tests unitarios: mensajes en 100 perfecto, 100 con
  pista, 100 incompleto, 80, 79, 50 y 49; textos del incompleto y sus singulares; tramos con respondidas y sin responder;
  grupos sin los vacíos; leyenda sin ceros y «1 fallo»; «40 s», «6 min» y «1 h 5 min»; «(nada)» y dos huecos; día con y sin
  mes y año.

## 3. Pantalla en el móvil

- [x] 3.1 `ResultCard`, `ResultBar` y `ResultLegend` según `H152-Resultado-movil` (`normal`, `flojo`, `incompleto`).
  Verificar con tests: porcentaje con su nombre accesible, mensaje, chip «Incompleto · respondiste 7 de 20» y 13 tramos
  grises.
- [x] 3.2 `AnswerGroups` y `AnswerRow` según `H152-Resultado-movil` (`normal` y `desplegado`). Verificar con tests: orden,
  plegados al entrar, `aria-expanded`, cambio resaltado, respuesta tachada solo en las falladas y pregunta sin enlace ni
  flecha con `entryId` `null`.
- [x] 3.3 `Achievements` según `H152-Resultado-movil` (`normal` y `flojo`). Verificar con tests: dominadas con sus frases,
  «1 vuelve a empezar» con 3 fallos, título «Para seguir practicando» sin dominadas y sección ausente sin ninguna.
- [x] 3.4 `NextStep` según `H152-Resultado-movil` (`normal` y `aldia`). Verificar con tests: 7 para hoy con enlace a
  `/tests/repaso`, al día con el siguiente repaso, bloque de carga sin las cifras de la caché, y solo «Volver a Tests» si
  falla el resumen.
- [x] 3.5 `ResultSkeleton`, `ResultFailure` y `PracticeResultPage` según `H152-Resultado-movil` (`cargando` y `error`), y la
  pantalla en su ruta de `router.tsx`. Verificar con `PracticeResultPage.test.tsx`: cabecera con el día, «Reintentar», `404`
  → Tests, foco en el título, y que Intro al llegar no empieza otro repaso.

## 4. Llegar y volver

- [x] 4.1 `PracticeTestPage` y `ExitPracticeSheet` (design.md §2). Verificar con tests: la última respuesta lleva al
  resultado con `replace` y `justFinished`; abandonar, sin la marca; abandonar con 0 respondidas, a Tests sin pedir el
  resultado; atrás desde el resultado, a Tests.
- [x] 4.2 Origen del detalle en `entries` (design.md §5) y `openGroups` en el historial (design.md §4). Verificar con tests:
  cerrar con ✕, `Esc` y deslizando vuelve al resultado con el grupo desplegado, también tras pasar a la entrada siguiente;
  desde «Registros» sigue quedando `/`; los tests del detalle siguen en verde.

## 5. Escritorio

- [x] 5.1 Banda y dos columnas según `H152-Resultado-escritorio` (`normal`, `desplegado`, `flojo`, `aldia`, `perfecto`), y
  `Esc`. Verificar con tests a 1280 px: siguiente paso dentro de la banda, `Esc` a Tests y «Tus respuestas» a todo el ancho
  sin la segunda columna.
- [ ] 5.2 Incompleto, cargando y error en escritorio, derivados del móvil (design.md §8). Verificar con tests sus textos y
  acciones, y añadir sus capturas a la PR para que el usuario los vea.

## 6. Celebración y movimiento

- [x] 6.1 `PerfectCard` y `model/confetti.ts` según `H152-Celebracion-movil`, `H152-BarraConfeti` y
  `H152-Resultado-escritorio` (`perfecto`) (design.md §9). Verificar con tests: 40 piezas siempre iguales; con `justFinished`
  se celebra y a los 2,3 s no quedan piezas; sin la marca, al recargar y al volver del detalle, tarjeta quieta; un 100 % con
  pista o incompleto no celebra.
- [x] 6.2 Entradas escalonadas y movimiento reducido. Verificar con un test que con movimiento reducido no hay confeti ni
  transformaciones.
- [x] 6.3 Comprobar en el navegador, contra los mocks o el backend local, cada estado de las mesas de h152: a 390 px los ocho
  de `H152-Resultado-movil`, a 1280 px los cinco de `H152-Resultado-escritorio` y los tres derivados, y la celebración
  comparada con los cuatro momentos de `H152-PerfectoSecuencia-movil`.

## 7. Cierre

- [x] 7.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de hecho de
  #98 marcado.
