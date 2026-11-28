## 1. Contrato y mocks

- [x] 1.1 `npm run api:sync` con mic-lessoner en la rama de reinalx/mic-lessoner#31 y exportar `EntryType` desde
  `entriesApi.ts` (design.md §9). Verificar que `schema.d.ts` tiene `type` en `Entry`, `RegisterEntryRequest` y
  `EditEntryRequest`, y que `npm run typecheck` pasa.
- [x] 1.2 `entriesHandlers` (`entry()` con `type: 'ERROR'`, `POST` y `PATCH` que devuelven el tipo) y
  `classSessionHandlers` (contadores por tipo). Verificar que los tests existentes siguen en verde.

## 2. Modelo

- [x] 2.1 `entryKind` lee `entry.type` (design.md §2). Verificar en `entryKind.test.ts`: `ERROR` → `error`,
  `IMPROVEMENT` → `improvement`.
- [x] 2.2 `EntryDraft.type`, `toRequest`, `sameContent`, `draftFromEntry`, `toEditRequest` y `draftStorage` versión 3.
  Verificar con tests: `type` en el cuerpo del alta; otro tipo es otro contenido; `toEditRequest` envía `type` solo si
  cambia; borradores de las versiones 1 y 2 se leen como `ERROR` y uno con un tipo desconocido se descarta.
- [x] 2.3 `changeType` en `useEntryCapture` y `useEntryEditor`. Verificar con tests de los hooks: cambiar el tipo
  conserva frases, explicación, etiquetas y clase; tras guardar el alta, `type` vuelve a `ERROR` y la clase se
  conserva.

## 3. Componentes compartidos

- [x] 3.1 `EntryTypeSelector` (`large` y `compact`) y `EntryTypeHint` según design.md §3, con las medidas y colores de
  `H29-Hoja-movil` y `H29-Dialogo-escritorio`. Verificar con Testing Library: `radiogroup` «Tipo de entrada», «Error»
  marcado por defecto, clic y flechas cambian la marcada y el foco, Intro no envía el formulario, `disabled` bloquea.
- [x] 3.2 `Sheet` con `headerAside`, `headerNote`, `showClose` y `size="wide"` (design.md §4). Verificar en
  `Sheet.test.tsx` que sin esas props se ve y se cierra igual que hoy, y que con `showClose={false}` no hay «Cerrar»
  y `Esc` sigue cerrando.
- [x] 3.3 `EntryPhraseFields`: etiqueta «Cómo sonaría más natural» con mejora y hueco `beforeActions`. Verificar que
  el aviso de campo obligatorio y el foco funcionan igual con las dos etiquetas.

## 4. Registrar

- [x] 4.1 Hoja «Nueva entrada» en móvil (`H29-Hoja-movil`, estados `error` y `mejora`; `H29-Mejora-movil`): selector
  bajo la cabecera y encima de «Clase», ayuda a 8 px. Verificar en `NewEntrySheet.test.tsx` a 390 px los escenarios
  «Error por defecto en móvil», «Elegir mejora», «Cambiar de tipo sin perder lo escrito», «Mejora sin forma mejorada»,
  «Registrar una mejora» (cuerpo con `type` `IMPROVEMENT`), «Error por defecto al enviar» y «Vuelve a error tras
  guardar».
- [x] 4.2 Diálogo de escritorio (`H29-Dialogo-escritorio`, estados `error` y `mejora`; `H29-Mejora-escritorio`):
  cabecera con el selector sin ✕, ayuda bajo ella, frases en fila, «Clase» debajo, pie con «Añadir explicación y
  etiquetas», «Cancelar» y «Guardar» `Enter` (design.md §4). Verificar con `setViewport` de escritorio los escenarios
  «Selector en la cabecera en escritorio», «Diálogo de escritorio», «Cancelar» (botón y `Esc`) y «Explicación y
  etiquetas», y que guardar con Intro en el segundo campo sigue funcionando.
- [x] 4.3 Formulario fijo de la clase en curso (`H29-ClaseEnCurso-escritorio`, design.md §6). Verificar en
  `InlineEntryForm.test.tsx` y en `ActiveClassSessionPage.test.tsx` los escenarios «Error por defecto en clase» y
  «Apuntar una mejora en clase» (vuelve a «Error», aparece como «Mejora» en la tabla y sube «mejoras»).

## 5. Editar

- [x] 5.1 «Editar entrada» (`H29-Editar-movil`; escritorio con el selector en la cabecera, design.md §5). Verificar en
  `EditEntryButton.test.tsx` / `EditEntryTags.test.tsx` los escenarios «De error a mejora» (`PATCH` solo con `type`),
  «Editar una mejora» y «Editar en escritorio», y que sin cambios se cierra sin enviar.

## 6. Ver el tipo y contadores

- [x] 6.1 `EntryPhrases` y `EntryTable` con `<del>` solo para errores (design.md §7). Verificar en `EntryCard.test.tsx`
  y `EntryTable.test.tsx` los escenarios «Mejora en la lista de la clase» y «Error en la lista de la clase» (texto sin
  `<del>` y distintivo «Mejora»).
- [x] 6.2 `withEditedEntry` y `withKindChange` (design.md §8) en `useRecordEditedEntry`. Verificar con tests de modelo
  y con «Cambiar un error a mejora en la clase en curso» en `ActiveClassSessionPage.test.tsx` («3 errores · 2
  mejoras»).
- [x] 6.3 Exportar `EntryTypeSelector`, `EntryTypeHint` y `EntryType` desde `src/features/entries/index.ts` para #61.
  Verificar con `npm run lint` (sin imports internos entre features).

## 7. Cierre

- [ ] 7.1 Revisión visual en `npm run dev` con MSW o el backend de mic#31: a 390 px contra `H29-Hoja-movil`,
  `H29-Mejora-movil` y `H29-Editar-movil`, y en escritorio contra `H29-Dialogo-escritorio`, `H29-Mejora-escritorio` y
  `H29-ClaseEnCurso-escritorio` (textos, posición del selector, colores, ayuda y etiqueta); carga, error y avisos de
  guardado sin cambios.
- [x] 7.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#10 marcado.
