## Context

- Este change parte de `feat/4-acceso-sesion` (PR #35, change `4-acceso-sesion`), que deja:
  - `apiClient` con la cabecera `X-XSRF-TOKEN` en `POST` y `ApiError` (`status`, `code`, `fieldErrors`);
  - `createQueryClient` con `QueryCache` y `MutationCache` que, ante `401 UNAUTHENTICATED` o `SESSION_EXPIRED`, dan la
    sesión por terminada y llevan al acceso;
  - `authHandlers` de MSW y `renderWithProviders` / `renderRoutes` en `shared/test`.
- `src/features/entries/` está vacía. `shared/ui` ya tiene `Sheet` (un `<dialog>` que es hoja inferior en móvil y
  diálogo centrado de 520 px desde 900 px, con título y «Cerrar»), `TextField` (con estilo `phrase` en Literata a 17 px),
  `TextArea`, `Field` (error con `aria-invalid` y `aria-describedby`), `Button` (`loading`), `Badge` (tono `pending`),
  `Icon` (`add`, `close`…) y `useToast`.
- `AppLayout` ya reserva el hueco `primaryAction`: fijo sobre la navegación inferior en móvil y arriba del menú lateral
  en escritorio. Nadie lo usa todavía.
- Las fechas no se envían: el backend fija `occurredAt` (decisión aprobada en la épica #12).

### Diseño

El diseño de la historia ([reinalx/mic-lessoner#27](https://github.com/reinalx/mic-lessoner/issues/27)) aún no existe.
Esta propuesta se apoya en el sistema visual base, tal como lo describe
[reinalx/mic-lessoner#7](https://github.com/reinalx/mic-lessoner/issues/7):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD) (concepto «cuaderno corregido»: papel
frío y tinta, marcador amarillo para lo que se corrige, naranja para los errores y azul para las mejoras; Bricolage
Grotesque, Figtree y Literata para las frases en inglés).

| Mesa de trabajo | Qué se toma |
|---|---|
| «Móvil · Hoja inferior» | Patrón de formulario en hoja inferior: el `Sheet` de `shared/ui`. |
| «Escritorio · Layout» | Menú lateral con «Nueva entrada» (atajo N), indicador de clase, búsqueda, filtros y tabla. De aquí, solo «Nueva entrada». |
| «Móvil · Inicio» | Botón flotante «Añadir» al alcance del pulgar, sobre la navegación inferior. |

Textos ya decididos en otros diseños y que se reutilizan: el título «Nueva entrada» y los campos «Lo que dije» y «Cómo
se dice» (#17 y #76), «Guardada. Ya puedes apuntar la siguiente.» (#17) y el patrón de «Sin conexión… lo que has
escrito sigue aquí.» con «Reintentar» (#14). Lo que #27 tiene que decidir está en «Open Questions».

### Contrato de API (de reinalx/mic-lessoner#28, change `28-registro-rapido`)

La SPA usa exactamente este contrato. No lo redefine: se sincroniza con `npm run api:sync` desde la rama
`feat/28-registro-rapido` de `mic-lessoner`.

| Operación | Petición | Respuestas que trata la SPA |
|---|---|---|
| `POST /api/entries` (`registerEntry`) | cabecera `Idempotency-Key` (UUID) + `RegisterEntryRequest { originalText (1..500), correctedText (1..500), explanation? (≤ 2000, anulable) }` | `201` `Entry` · `200` `Entry` (reintento ya registrado) · `400` `VALIDATION_ERROR` con `errors[].field` · `401` `UNAUTHENTICATED` / `SESSION_EXPIRED` · `403` `ACCESS_DENIED` · `409` `IDEMPOTENCY_KEY_REUSED` · `500` |

- `Entry`: `id`, `originalText`, `correctedText`, `explanation` (`string | null`), `pending`, `occurredAt`, `createdAt`
  y `updatedAt`.
- Mismo contenido con la misma clave → `200` con la entrada ya creada. Otro contenido con la misma clave → `409`. La
  comparación ignora los espacios alrededor.
- Las frases no pueden estar en blanco. El backend recorta los espacios y trata una explicación en blanco como ausente.

## Goals / Non-Goals

**Goals:**
- Que apuntar una entrada sean dos frases y un Intro, con el teclado del móvil siempre abierto.
- No perder nunca lo escrito por un fallo, y que reintentar no duplique.
- Separar la lógica del registro de su presentación, para que el formulario fijo de la clase en curso (#16), el campo
  «Clase» (#75), las etiquetas (#45) y el tipo (#29) se añadan sin rehacerla.

**Non-Goals:**
- Cola de envíos sin conexión ni sincronización en segundo plano.
- Mostrar la entrada guardada: aún no hay listas.

## Decisions

### 1. Estructura de la feature `entries`

```
src/features/entries/
├── api/entriesApi.ts           # registerEntry(request, idempotencyKey): Entry
├── model/entryDraft.ts         # EntryDraft, emptyDraft, draftErrors(draft), toRequest(draft), sameContent(a, b)
├── model/idempotencyKey.ts     # newIdempotencyKey(), keyForAttempt(draft, lastAttempt)
├── model/saveFailure.ts        # saveFailure(error): invalid(fields) | offline | unexpected | keyReused
├── model/draftStorage.ts       # loadUnsaved(), storeUnsaved(draft, attempt), clearUnsaved()
├── hooks/useRegisterEntry.ts   # useMutation sobre registerEntry
├── hooks/useEntryCapture.ts    # borrador, errores, clave, envío, limpieza y foco
├── components/EntryForm.tsx    # campos, avisos y «Guardar» sobre useEntryCapture
├── components/NewEntrySheet.tsx
├── components/AddEntryButton.tsx
├── testing/entriesHandlers.ts  # handlers de MSW del contrato
└── index.ts                    # AddEntryButton, NewEntrySheet, EntryForm, useEntryCapture, entriesQueryKeys y entriesHandlers
```

- `EntryDraft` es `{ originalText, correctedText, explanation }`, siempre `string`. `toRequest` recorta y omite la
  explicación vacía. `sameContent` compara los borradores ya recortados, igual que el backend.
- `draftErrors` devuelve los mensajes de los campos que faltan: «Escribe lo que dijiste» y «Escribe cómo se dice»
  (provisionales hasta #27, con el estilo de «Escribe tu usuario» de #10).
- `useEntryCapture` es el núcleo reutilizable: lo usa `EntryForm` y lo podrá usar el formulario fijo de #16 con otra
  presentación. Recibe `onSaved(entry)`, para que #16 pueda poner la entrada arriba de su lista al instante.
- `entriesQueryKeys.all = ['entries']`: al guardar se invalidan las queries que cuelguen de ella. Hoy no hay ninguna;
  las listas de #16, #32 y #38 la usarán.

### 2. Acceso y contenedor

- `AddEntryButton` abre `NewEntrySheet`. En móvil es el botón flotante «Añadir» con el icono `add`; en escritorio, un
  `Button` primario «Nueva entrada» a todo el ancho del menú lateral. Es un solo elemento: el layout ya lo coloca en un
  sitio u otro con `grid-template-areas`, y el texto cambia con CSS (el nombre accesible es «Nueva entrada» en los dos).
- `router.tsx` monta `<AppLayout primaryAction={<AddEntryButton />} />`. `src/app` importa del `index.ts` de
  `entries`, como compositor de features.
- `NewEntrySheet` usa el `Sheet` de `shared/ui` con el título «Nueva entrada». Al abrirse, lleva el foco a «Lo que dije»
  para que el teclado del móvil salga ya. Al cerrarse, el formulario sigue montado y conserva lo escrito mientras la
  app esté abierta (ver la pregunta abierta 4).
- El atajo N de «Escritorio · Layout» queda para #32.

### 3. Formulario y teclado (`EntryForm`)

- Formulario nativo con `noValidate`:
  - «Lo que dije»: `TextField` `phrase`, `lang="en"`, `autoCorrect="off"`, `autoCapitalize="sentences"`,
    `spellCheck={false}`, `autoComplete="off"`, `maxLength={500}` y `enterKeyHint="next"`. Intro lleva el foco a «Cómo
    se dice» sin enviar. Sin autocorrección, porque corregiría justo el error que se quiere apuntar, y con el teclado en
    español cambiaría las palabras inglesas.
  - «Cómo se dice»: igual, con `enterKeyHint="send"`. Intro envía el formulario.
  - «Añadir explicación»: botón de texto que despliega `TextArea` «Explicación» (`optional`, `maxLength={2000}`) y le
    da el foco. Intro en la explicación es un salto de línea; se guarda con «Guardar» o con Intro en «Cómo se dice».
  - «Guardar»: `Button` primario `fullWidth`, `type="submit"`, con `loading` y «Guardando…» mientras espera.
- Validación al enviar, con `draftErrors`: marca cada campo que falta, lleva el foco al primero y no llama a la API. El
  error de un campo desaparece al escribir en él. Un `400 VALIDATION_ERROR` del servidor marca los campos de
  `errors[].field` (`originalText`, `correctedText`, `explanation`) con el mismo texto; un campo que no sea de estos
  cuenta como error inesperado.
- Avisos (uno a la vez, encima de «Guardar», con la animación `motion.rise` de los avisos del acceso):

  | Origen | Aviso | Rol | Botón |
  |---|---|---|---|
  | `201` / `200` | «Guardada. Ya puedes apuntar la siguiente.» (tono éxito); desaparece al escribir o a los 4 s | `status` | «Guardar» |
  | Red (`TypeError`) | «Sin conexión. La entrada no se ha guardado, pero lo que has escrito sigue aquí.» (tono error) | `alert` | «Reintentar» |
  | `5xx`, `403`, `409` u otro | «No se ha podido guardar. Inténtalo de nuevo.» (tono error) | `alert` | «Reintentar» |
  | `401` | — (lo trata `createQueryClient`: acceso con el aviso de sesión caducada) | — | — |

  Los textos son provisionales hasta #27, salvo los que ya vienen de #14 y #17.

### 4. Envío, clave de idempotencia y borrador local

`useEntryCapture` guarda el último intento fallido como `{ key, content }`, y al guardar:

1. Si hay errores de campos, los muestra y para.
2. `key = keyForAttempt(draft, lastAttempt)`: la clave del último intento si `sameContent(draft, lastAttempt.content)`;
   si no, `newIdempotencyKey()`.
3. `useRegisterEntry` (`networkMode: 'always'`, como el login: sin red tiene que fallar al momento y no quedarse en
   pausa) llama a `registerEntry(toRequest(draft), key)`, que envía `POST /api/entries` con la cabecera.
4. Si responde `201` o `200`: `clearUnsaved()`, borra `lastAttempt`, vacía el borrador, pliega la explicación, lleva el
   foco a «Lo que dije», muestra el aviso, invalida `entriesQueryKeys.all` y llama a `onSaved(entry)`.
5. Si falla: `lastAttempt = { key, content: draft }` y `storeUnsaved(draft, lastAttempt)`. Con `409
   IDEMPOTENCY_KEY_REUSED`, en cambio, `lastAttempt` se borra para que el siguiente intento use una clave nueva.
6. Mientras haya un borrador guardado en el dispositivo, cada cambio lo actualiza, para que lo que se corrija después
   del fallo tampoco se pierda.

- `draftStorage` usa `localStorage` (`lessoner.entries.unsavedDraft`, JSON con versión) y envuelve cada lectura y
  escritura en `try/catch`: en modo privado o sin espacio, el borrador sigue en memoria y nada falla. Un valor que no
  se pueda leer se descarta.
- Al montarse, `useEntryCapture` recupera el borrador guardado y su último intento, si los hay. Así sobreviven a cerrar
  la hoja, a recargar, a que el sistema cierre la PWA y a que la sesión caduque.
- `newIdempotencyKey()` usa `crypto.randomUUID()` y, si no existe (contexto no seguro, p. ej. al probar en el móvil
  contra `http://<ip-local>`), genera un UUID v4 con `crypto.getRandomValues`.
- Cambiar el contenido tras un fallo usa una clave nueva, así que el backend no responde `409` por nuestra culpa. Ver
  el riesgo de las dos entradas.

### 5. Tests y mocks

- `entriesHandlers` (MSW), tipados con `schema.d.ts` para que un cambio del contrato rompa los mocks: `registered`
  (`201` con una `Entry` hecha a partir de la petición, y opcionalmente captura de la petición), `replayed` (`200`),
  `invalid(fields)` (`400`), `offline` (`HttpResponse.error()`), `serverError` (`500`), `keyReused` (`409`) y
  `sessionExpired` (`401`).
- Tests unitarios de `entryDraft`, `idempotencyKey`, `saveFailure` y `draftStorage` (con un `localStorage` que lanza).
- Tests de componentes con Testing Library, `user-event` y MSW sobre `NewEntrySheet` y `AddEntryButton`, uno por
  escenario de `specs/entries/spec.md`. La clave de cada petición se lee de la cabecera capturada por el handler.

## Risks / Trade-offs

- [Sin diseño de #27] Lo visual se apoya en el sistema base y en otros diseños, y los textos nuevos son provisionales.
  → Si #27 cambia algo de la sección «Open Questions», se actualiza este change antes de implementarlo o en una `[FE]`
  posterior; la lógica (`useEntryCapture`) no depende de ello.
- [Solapamiento con #32] El acceso desde cualquier pantalla es el primer criterio de #32, y la `[FE]`
  reinalx/spa-lessoner#11 tiene en su alcance «Botón flotante en el layout». → Se incluye aquí porque sin acceso el
  formulario no se puede usar ni revisar a 390 px. #32 se queda con la fecha, el atajo N y los refrescos. Ver la
  pregunta abierta 1.
- [Dos entradas en un caso raro] Si un envío llega al servidor pero su respuesta se pierde, y el usuario corrige el
  texto antes de reintentar, se crea una segunda entrada con el texto corregido. → Es el precio de no responder `409` a
  quien corrige; la entrada de más se podrá eliminar con #41.
- [«Guardar» tapado por el teclado] En iOS el teclado no cambia `dvh` y la hoja inferior puede quedar debajo. → Intro
  en «Cómo se dice» guarda sin ver el botón (es lo que pide el criterio). Se comprueba en la revisión a 390 px y, si el
  botón queda tapado, se ajusta la hoja con `visualViewport`.
- [Borrador en el dispositivo] Queda en `localStorage` hasta que se guarda; en un dispositivo compartido, otra persona
  podría verlo tras cerrar sesión. → App personal con un único usuario. Si hiciera falta, cerrar sesión lo borraría.
- [PR apilada] Depende de PR #35 sin mergear y de la spec en la rama de la `[BE]`. → Rama `feat/9-registro-rapido`
  sobre `feat/4-acceso-sesion`; se resincroniza el contrato si cambia antes del merge.

## Open Questions

Para el diseño de #27; ninguna cambia la lógica ni los tests de envío, idempotencia y borrador:

1. **Acceso** (para el usuario, más que para #27): ¿se queda aquí el botón «Añadir» / «Nueva entrada» del layout, como
   propone este change, o se deja para #32? Si se deja, este change tendría que abrir el formulario desde otro sitio
   provisional.
2. **Tipo, error o mejora**: llega con #29 (#30 diseña el selector). ¿#27 le reserva un sitio en el formulario? Este
   change no lo pinta.
3. **Explicación**: ¿plegada tras «Añadir explicación», como se propone, o visible desde el principio? ¿Y dónde
   aparecerán las etiquetas de #45 y el campo «Clase» de #75 (que irá arriba, según #76)?
4. **Cerrar con texto sin guardar**: ¿se conserva (como se propone), se pregunta o se descarta? ¿Hace falta una acción
   «Descartar»?
5. **Borrador recuperado**: ¿se avisa al abrir el formulario de que tiene una entrada sin guardar?
6. **Confirmación**: ¿«Guardada…» indica que queda pendiente cuando no tiene explicación, o basta con el distintivo
   «Pendiente» en las listas?
7. **Textos** de validación y del error inesperado, y si «Guardar» va fijo al pie de la hoja.
