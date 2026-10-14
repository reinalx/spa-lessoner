## 1. Contrato

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync`, con `mic-lessoner` en la rama `feat/37-editar-entrada` de
  reinalx/mic-lessoner#37, y commitear `openapi.yml` y `schema.d.ts`. Verificar que `schema.d.ts` incluye
  `/entries/{id}` con `patch`, `EditEntryRequest` (los tres campos opcionales) y las respuestas `200`, `400` y `404`, y
  que `npm run typecheck` pasa.

## 2. Feature `entries`: datos y reglas

- [ ] 2.1 Handlers de la edición en `testing/entriesHandlers.ts` (design.md §5), tipados con `schema.d.ts`. Verificar
  que `npm run typecheck` falla si una respuesta no encaja con el esquema (comprobado en local y revertido).
- [ ] 2.2 `editEntry` en `api/entriesApi.ts`, `model/entryEdit.ts` y `notFound` en `model/saveFailure.ts` (design.md
  §1). Verificar con tests unitarios: `draftFromEntry` con y sin explicación; `toEditRequest` devuelve solo los campos
  cambiados y recortados, `explanation: ''` al vaciarla y `null` sin cambios o con solo espacios añadidos;
  `missingToComplete` con la explicación en blanco y escrita; `saveFailure` clasifica `404 ENTRY_NOT_FOUND`; `editEntry`
  envía `PATCH` con el cuerpo y devuelve la `Entry`.
- [ ] 2.3 Hooks `useEditEntry` (`networkMode: 'always'`) y `useEntryEditor` (design.md §2), con `onSaved(entry, {
  completed })`, `onGone()` y `invalidateDependentQueries(queryClient, 'entries')` de `src/shared/api/dependentQueries.ts`
  tras un `200` y tras un `404` (si #11 aún no lo ha creado, se crea aquí tal como lo define `11-anadir-y-refrescar`).
  Verificar con un test del hook que, tras guardar, se vuelve a pedir una consulta con `meta: { dependsOn: ['entries'] }`
  y no una independiente; el resto, con los tests de componentes de 3.x.

## 3. Feature `entries`: formulario de edición

- [ ] 3.1 Extraer `EntryFields` (`PhraseFields` y `ExplanationField`) de `EntryForm` (design.md §3) sin cambiar el
  registro. Verificar que los tests de `EntryForm` y `NewEntrySheet` de #9 siguen en verde sin tocarlos.
- [ ] 3.2 `EditEntryForm` y `EditEntrySheet` (design.md §3). Verificar con Testing Library + MSW, un test por escenario
  de `specs/entries/spec.md`: valores iniciales con y sin explicación, sin campo de fecha; aviso «Pendiente: falta la
  explicación» que desaparece al escribirla; cuerpo con solo lo cambiado, recortado, y `X-XSRF-TOKEN`; explicación
  vaciada → `""`; Intro en «Cómo se dice» guarda; sin cambios → se cierra sin petición; «Guardando…» sin doble envío y
  sin cerrar; `200` → cierra con «Cambios guardados.»; pendiente que queda completa → «Entrada completada.»; «Cancelar»,
  «Cerrar» y Escape sin petición; campos obligatorios en blanco (mensaje, `aria-invalid`, foco, sin petición); `400` del
  servidor; sin conexión y `500` con «Reintentar» y lo editado conservado; reintento con el mismo cuerpo; `404` →
  «Esta entrada ya no existe.»; `401` → acceso.
- [ ] 3.3 `EditEntryButton` en sus dos variantes y lo nuevo de `index.ts` (`EditEntryButton`, `EditEntrySheet`,
  `useEntryEditor`, `ExplanationField`). Verificar con tests: «Editar entrada» abre la hoja con el foco en «Lo que dije»
  y la ruta no cambia; «Completar» la abre con la explicación desplegada y con el foco; al volver a abrir tras cancelar,
  están los valores guardados. Verificar también que nada fuera de la feature importa sus ficheros internos
  (`grep -r "features/entries/" src --include=*.ts* | grep -v "src/features/entries"` vacío).

## 4. Integración en la clase en curso (necesita la lista de reinalx/spa-lessoner#6)

- [ ] 4.1 Poner `EditEntryButton` en cada tarjeta y fila de la lista de la clase en curso, y la variante «Completar»
  en las pendientes (design.md §4), con la consulta de la lista declarando `meta: { dependsOn: ['entries'] }` si #6 no
  lo hace ya. Verificar con una prueba de la pantalla de la clase (MSW): editar la forma correcta
  de una entrada y verla cambiada en la lista sin recargar; completar una pendiente y ver que pierde «Pendiente»;
  cancelar y ver la lista igual.

## 5. Verificación y cierre

- [ ] 5.1 Revisión visual a 390 px y a 1280 px con `npm run dev` y el backend de la `[BE]` (o los handlers): accesos de
  44 px, hoja y diálogo, foco y teclado del móvil, explicación larga sin desplazamiento horizontal, avisos y
  «Reintentar» con la red desactivada en las herramientas del navegador.
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#12 actualizado. El estado de «carga» es el «Guardando…» del botón y el de «vacío» no
  aplica (la edición siempre parte de una entrada).
