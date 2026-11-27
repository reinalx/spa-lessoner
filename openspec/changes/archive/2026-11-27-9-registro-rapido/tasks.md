## 1. Contrato

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync`, con `mic-lessoner` en la rama `feat/28-registro-rapido` de
  reinalx/mic-lessoner#28, y commitear `openapi.yml` y `schema.d.ts`. Verificar que `schema.d.ts` incluye
  `/entries` con la cabecera `Idempotency-Key`, `RegisterEntryRequest`, `Entry` (`explanation: string | null`) y las
  respuestas `200`, `201`, `400`, `409`, y que `npm run typecheck` pasa.

## 2. Feature `entries`: datos y reglas

- [ ] 2.1 `testing/entriesHandlers.ts` con los handlers de design.md §5, tipados con `schema.d.ts`. Verificar que
  `npm run typecheck` falla si una respuesta no encaja con el esquema (comprobado en local y revertido).
- [ ] 2.2 `api/entriesApi.ts` y `model/entryDraft.ts`, `model/idempotencyKey.ts` y `model/saveFailure.ts` (design.md §1
  y §4). Verificar con tests unitarios: `toRequest` recorta y omite la explicación en blanco; `draftErrors` con campos
  vacíos y solo con espacios; `sameContent` ignora los espacios alrededor; `keyForAttempt` reutiliza la clave con el
  mismo contenido y genera otra si cambia; `newIdempotencyKey` devuelve un UUID v4 también sin `crypto.randomUUID`;
  `saveFailure` clasifica `TypeError`, `400 VALIDATION_ERROR` (con sus campos), `409 IDEMPOTENCY_KEY_REUSED` y `500`;
  `registerEntry` envía la cabecera y el cuerpo y devuelve la `Entry` con `201` y con `200`.
- [ ] 2.3 `model/draftStorage.ts` (design.md §4). Verificar con tests: guarda y recupera borrador e intento, borra,
  descarta un valor ilegible y no lanza si `localStorage` lanza al leer o escribir.
- [ ] 2.4 Hooks `useRegisterEntry` (`networkMode: 'always'`) y `useEntryCapture` (design.md §4), con `onSaved` y la
  invalidación de `entriesQueryKeys.all`. Se verifican con los tests de componentes de 3.x.

## 3. Feature `entries`: formulario y acceso

- [ ] 3.1 `EntryForm` (design.md §3) sobre `useEntryCapture`. Verificar con Testing Library + MSW, un test por
  escenario de `specs/entries/spec.md`: campos y explicación plegada; atributos `lang`, `autocorrect`, `spellcheck`,
  `autocomplete` y `enterkeyhint`; Intro pasa a «Cómo se dice» sin enviar; Intro en «Cómo se dice» envía; campos que
  faltan (mensajes, `aria-invalid`, foco, sin petición y texto conservado); `400` del servidor; cuerpo recortado y
  cabeceras `Idempotency-Key` y `X-XSRF-TOKEN`; «Guardando…» sin doble envío; guardada (campos vacíos, foco y aviso) y
  clave nueva en la siguiente; sin conexión y `500` con «Reintentar» y lo escrito conservado; reintento con la misma
  clave; clave nueva tras corregir; `409` y clave nueva después.
- [ ] 3.2 Borrador en el dispositivo. Verificar con tests: tras un fallo, el borrador está en `localStorage`; al
  volver a montar el formulario se recupera y al guardar sin cambios usa la clave del fallo; guardado, desaparece; un
  `401 SESSION_EXPIRED` lleva al acceso y, tras entrar de nuevo, el formulario tiene lo escrito.
- [ ] 3.3 `NewEntrySheet` y `AddEntryButton` (design.md §2). Verificar con tests: al pulsar «Nueva entrada» se abre la
  hoja con el foco en «Lo que dije» y la ruta no cambia; «Cerrar», Escape y un clic fuera la cierran; al reabrirla
  conserva lo escrito.
- [ ] 3.4 `index.ts` de `entries` con lo que usan `src/app` y los tests. Verificar que nada fuera de la feature importa
  sus ficheros internos (`grep -r "features/entries/" src --include=*.ts* | grep -v "src/features/entries"` vacío).

## 4. Integración en la app

- [ ] 4.1 `router.tsx` pasa `<AddEntryButton />` al `primaryAction` de `AppLayout`. Verificar con `AppLayout.test.tsx`
  y `App.test.tsx` actualizados que «Nueva entrada» está en Registros, Clases, Métricas y Etiquetas.

## 5. Verificación y cierre

- [ ] 5.1 Revisión visual a 390 px y a 1280 px con `npm run dev` y el backend de la `[BE]` (o los handlers): botón
  flotante sobre la navegación, hoja y diálogo, foco y teclado, Intro para guardar con el teclado del móvil abierto
  (emulado), avisos, «Reintentar» sin conexión (red desactivada en las herramientas del navegador), borrador tras
  recargar y sin desplazamiento horizontal. Anotar en la PR si «Guardar» queda tapado por el teclado y cómo se ha
  resuelto.
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#9 actualizado. El estado «vacío» no aplica (no hay listas) y el de «carga» es el
  «Guardando…» del botón.
