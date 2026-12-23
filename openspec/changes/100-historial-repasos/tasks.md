## 1. Contrato y base

- [x] 1.1 Rama `feat/100-historial-repasos` desde `main` actualizada y PR en borrador con `Closes #100`. Verificar con `gh pr
  view` que apunta a `main`.
- [x] 1.2 `npm run api:sync` con `mic-lessoner` en la rama `feat/157-historial-repasos` y commit de `openapi.yml` y `schema.d.ts`.
  Verificar que `schema.d.ts` tiene `/practice/progress`, `/practice/entries`, el `get` de `/practice/tests` y `EntryReview`. Si la
  rama aún no tiene la spec, seguir con los mocks (1.3) y hacer este paso antes de pasar la PR a revisión.
- [x] 1.3 Handlers y fábricas de MSW (design.md §8), funciones de `api/`, `usePracticeProgress`, `usePastTests`, `usePracticeEntries` y
  `refreshPractice` (design.md §1). Verificar con tests: responder y abandonar vuelven a pedir el progreso y el detalle de la
  entrada, y no la pregunta actual; eliminar una entrada vuelve a pedir el progreso.
- [x] 1.4 Enlace de volver y formato de los meses en `shared` (design.md §3). Verificar que los tests de `settings`, `tags` y
  `class-sessions` siguen en verde sin cambiar lo que comprueban.

## 2. Tests en el móvil

- [x] 2.1 `model/progressView.ts` (design.md §2). Verificar con tests unitarios: altos con máximo, con 0 y con todo a 0; «1
  dominada»; «7 de 20 preguntas · 2 min», «1 pregunta»; fecha con y sin año; texto alternativo de los porcentajes.
- [x] 2.2 `LevelsSection` según `H155-Tests-movil` (`normal`), y los tokens de los niveles. Verificar con tests: seis escalones con su
  cifra y su plazo, enlace con 9 dominadas y sin enlace con 0.
- [x] 2.3 `ResultsSection` según `H155-Tests-movil` (`historial` `completo`). Verificar con tests: 10 y 4 barras, sus textos, y la
  sección ausente con `results` `null`.
- [x] 2.4 `StrugglingSection` según `H155-Tests-movil` (`completo`). Verificar con tests: «Ver las 7», sin fila con 3, y ausente sin
  ninguna.
- [x] 2.5 `PastTestsSection` según `H155-Tests-movil` (`completo`), `H155-TestsUnRepaso-movil` y `H155-TestsSinRepasos-movil`.
  Verificar con tests: chip «Incompleto», «Ver los 14», enlace al resultado y estado vacío.
- [x] 2.6 `PracticePage` con las cuatro secciones, la carga de `H155-TestsCargando-movil` y el fallo del progreso; borrar
  `ProgressBand`, `MasteredCard` y `LevelLadder`. Verificar con `PracticePage.test.tsx`: orden, las tarjetas `medias` y `aldia` con
  secciones, `vacia` sin ellas, `error`, y progreso fallido con «Empezar repaso» utilizable.

## 3. Listas completas

- [x] 3.1 `PracticeListPage` y `PastTestsPage` según `H155-Repasos-movil`, `H155-RepasosCargando-movil` y `H155-RepasosError-movil`,
  con su ruta. Verificar con tests: totales y singulares, sin «incompletos» con 0, mes partido entre dos páginas, reintento de la
  primera página y de la segunda, y volver a Tests desde Tests y con enlace directo.
- [x] 3.2 `PracticeEntriesPage` según `H155-Resisten-movil` y `H155-Dominadas-movil`, con sus rutas. Verificar con tests: `filter` de
  cada una, notas, «Dominada el 16 dic · Vuelve el 14 feb», «Vuelve hoy» y lista vacía → `/tests`.

## 4. Detalle de una entrada

- [x] 4.1 `model/reviewBlock.ts` y `ReviewBlock` según `H155-BloqueRepaso` y los tres estados de `H155-BloqueRepasoEstados-movil`.
  Verificar con tests: hoy, atrasada, mañana, 7 y 8 días, cambio de día en la zona del dispositivo; «1 acierto» y «1 fallo»;
  nueva y dominada.
- [x] 4.2 `EntryReviewSlot`, `renderReview` y `entryReviewSlot` en `router.tsx` (design.md §4), según `H155-Detalle-movil` y
  `H155-Detalle-escritorio`. Verificar con tests: encima de «Clase», en gris mientras llega, «Nueva» tras editar una frase y sin
  cambios tras editar la explicación.
- [x] 4.3 Origen del detalle (design.md §5). Verificar con tests: cerrar con ✕, `Esc` y deslizando vuelve a Tests y a cada lista,
  también tras pasar a la entrada siguiente; desde un resultado y desde «Registros», como antes.

## 5. Resultado con otro repaso a medias

- [x] 5.1 `NextStep` (design.md §6), en la tarjeta del móvil y en la banda de escritorio de `H152-Resultado-movil` y
  `H152-Resultado-escritorio`. Verificar con tests: «Continuar repaso» con `inProgressTest` y «Empezar otro repaso» sin él.

## 6. Escritorio y movimiento

- [x] 6.1 Rejilla de Tests según `H155-Tests-escritorio` y las tres listas según `H155-Repasos-escritorio` (design.md §3 y §7).
  Verificar con tests a 1280 px: «Nivel 1» en los escalones, enlace «Tests» y título en las listas; y en el navegador, dos filas
  de dos con la misma altura y «Repasos anteriores» a fila entera con tres secciones.
- [x] 6.2 Entradas escalonadas y movimiento reducido. Verificar con un test que con movimiento reducido no hay transformaciones y que
  un refresco no repite la entrada.
- [x] 6.3 Comprobar en el navegador, mesa a mesa, todas las de la página h155 (proposal.md): las de móvil a 390 px y las de escritorio
  a 1280 px. Verificar además que, con 45 repasos, al volver del resultado la lista sigue donde estaba, y añadir a la PR las
  capturas de lo que no tiene mesa: tres secciones en escritorio, las listas de entradas en escritorio y «Continuar repaso».

## 7. Cierre

- [x] 7.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de hecho de #100
  marcado.
