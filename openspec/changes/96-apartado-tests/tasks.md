## 1. Contrato y base

- [ ] 1.1 Rama `feat/96-apartado-tests` desde `main` actualizada.
- [ ] 1.2 `npm run api:sync` con `mic-lessoner` en la rama `feat/148-resumen-repaso` y commit de `openapi.yml` y
  `schema.d.ts`. Verificar que `schema.d.ts` tiene `/practice/summary` y `PracticeSummary`. Si la rama aún no tiene la
  spec, seguir con los mocks (1.4) y hacer este paso antes de pasar la PR a revisión (design.md §7).
- [ ] 1.3 Mover `deviceTimeZone()` y `todayIn()` a `src/shared/format/deviceDate.ts` y que Métricas los importe de ahí.
  Verificar que los tests de Métricas siguen en verde.
- [ ] 1.4 `features/practice` con `paths.ts`, `api/practiceApi.ts`, `testing/practiceHandlers.ts` (resumen por estado y
  error, design.md §7) e `index.ts`; fila nueva en `src/features/README.md`.

## 2. Consulta y refresco

- [ ] 2.1 `usePracticeSummary()` (design.md §2). Verificar con un test (MSW) que pide `timeZone` con la zona del
  dispositivo.
- [ ] 2.2 Recurso `class-sessions` en `dependentQueries.ts` e invalidación en `useStartClassSession` y
  `useFinishClassSession` (design.md §3); actualizar «Refrescar lo que sale de las entradas» en
  `src/features/README.md`. Verificar con tests que empezar y terminar una clase vuelven a pedir el resumen y que
  registrar una entrada también.

## 3. Pantalla «Tests»

- [ ] 3.1 `model/practiceView.ts` y `model/practiceTexts.ts` (design.md §4). Verificar con tests unitarios la prioridad
  de estados (a medias antes que vacía, al día y para repasar), los plurales y el día del siguiente repaso («jueves 17»
  a 2 días, «lunes 18 de enero» a más de 7).
- [ ] 3.2 `ReviewCard` con `ReviewSplitBar` y `TestProgressBar`, según `H146-Tests-movil` (`estado` `toca`) y las
  variantes `H146-TestsNormal-movil` y `H146-TestsMedias-movil`. Verificar con Testing Library: textos, chip y fondo
  de cada variante, «45 para repasar», un solo tramo con 0 para recordar, 7 de 20 tramos marcados y el enlace a
  `/tests/repaso` en «Empezar repaso» y «Continuar repaso».
- [ ] 3.3 `UpToDateCard` (`H146-TestsAlDia-movil`), `PracticeEmpty` (`H146-TestsVacia-movil`), `PracticeSkeleton`
  (`H146-TestsCargando-movil`) y `PracticeFailure` (`H146-TestsError-movil`). Verificar con tests: siguiente repaso, el
  botón «Registrar un error» que abre la hoja de nueva entrada, la carga anunciada y «Reintentar» que vuelve a pedir y
  muestra el resumen.
- [ ] 3.4 `MasteredCard`, `LevelLadder` y `PastTestsEmpty` según las mismas mesas. Verificar con tests: «9 dominadas»,
  los seis peldaños con sus plazos y el estado vacío de «Repasos anteriores»; no salen en vacía, carga ni error.
- [ ] 3.5 `PracticePage` (`refetchOnMount: 'always'`), ruta `tests` en `router.tsx` con su `handle` y el `emptyAction`
  (design.md §1), y la maquetación de escritorio de `H146-Tests-escritorio` (tres bandas, máximo 960 px, botón de 220 px a
  la derecha). Verificar con `PracticePage.test.tsx` cada estado de `practiceView` y que al volver a entrar se pide otra
  vez el resumen.

## 4. Navegación

- [ ] 4.1 Icono `practice` en `Icon.tsx`, «Tests» en `NAVIGATION` y `indicators` en `AppLayout` en lugar de
  `pendingIndicator` (design.md §6), con la barra inferior en cuatro columnas. Verificar que los tests del layout y del
  contador de pendientes siguen en verde y añadir los escenarios de «Secciones de la navegación principal» (cuatro secciones, barra
  repartida, «Tests» marcada en `/tests`).
- [ ] 4.2 `PracticeNavDot` y `PracticeNavLabel` según `H146-AvisoNav-movil` y `H146-Tests-escritorio`. Verificar con
  tests: con `reminder` `true`, punto y «Tests, te toca repasar» desde «Registros»; con `false`, cargando o con error, ni
  punto ni texto; al empezar una clase el punto desaparece.

## 5. Movimiento y comprobación visual

- [ ] 5.1 Entrada escalonada de las tarjetas (0/45/85 ms, fundido y 6 px), pulsación a 0,97, aparición del punto (150
  ms, 0,9 → 1) y solo fundidos con movimiento reducido, reutilizando `motion` de `shared/ui`. Verificar con un test que
  con movimiento reducido no hay transformaciones.
- [ ] 5.2 Comprobar en el navegador, contra los mocks o el backend local, cada mesa de la página h146: a 390 px los siete
  estados de `H146-Tests-movil` y `H146-AvisoNav-movil` (con y sin clase en curso), y a 1280 px `H146-Tests-escritorio`.

## 6. Cierre

- [ ] 6.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de #96 marcado.
