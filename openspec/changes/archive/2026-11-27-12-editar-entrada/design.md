## Context

- Este change se apoya en tres propuestas aún sin implementar:
  - `9-registro-rapido` ([reinalx/spa-lessoner#9](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)),
    aprobada como base: feature `entries` con `EntryDraft` (`originalText`, `correctedText`, `explanation`, siempre
    `string`), `draftErrors` («Escribe lo que dijiste», «Escribe cómo se dice»), `saveFailure`, `entriesQueryKeys.all
    = ['entries']`, `useEntryCapture`, `EntryForm` (frases con `lang="en"`, sin autocorrección, Intro que pasa de campo
    y guarda, explicación plegada tras «Añadir explicación») y `entriesHandlers` de MSW.
  - La `[FE]` de la clase en curso, [reinalx/spa-lessoner#6](https://github.com/reinalx/spa-lessoner/issues/6)
    ([#16](https://github.com/reinalx/mic-lessoner/issues/16)), que se especifica a la vez: pinta las entradas de la
    clase (tarjeta del sistema base en móvil y tabla en escritorio, según #17). Es la única lista de entradas que
    existirá cuando se haga este change, y donde se pone el acceso.
  - `11-anadir-y-refrescar` ([reinalx/spa-lessoner#11](https://github.com/reinalx/spa-lessoner/issues/11#issuecomment-6168355032),
    [#32](https://github.com/reinalx/mic-lessoner/issues/32)): crea `src/shared/api/dependentQueries.ts` con
    `invalidateDependentQueries(queryClient, 'entries')`, que invalida las consultas con clave `['entries', …]` y las
    que declaran `meta: { dependsOn: ['entries'] }` (la clase en curso, sus contadores y las métricas). Su regla es que
    toda mutación que cree, cambie o elimine entradas la llame.
- `main` ya tiene `4-acceso-sesion`: `apiClient` envía `X-XSRF-TOKEN` en `POST`, `PUT`, `PATCH` y `DELETE`; un `401`
  de sesión terminada lleva al acceso desde `createQueryClient`. `shared/ui` tiene `Sheet` (hoja inferior que desde
  900 px es un diálogo centrado), `TextField`, `TextArea`, `Button` (`loading`, variantes `primary` y `secondary`),
  `Badge` (tono `pending`), `Icon` (`edit`, `close`, `alert`…) y `useToast`.

### Diseño

El diseño de la historia ([reinalx/mic-lessoner#36](https://github.com/reinalx/mic-lessoner/issues/36)) aún no existe.
Esta propuesta toma lo ya decidido en el [sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD):

| Origen | Qué se toma |
|---|---|
| «Móvil · Hoja inferior» y «Componentes base» ([#7](https://github.com/reinalx/mic-lessoner/issues/7)) | La hoja inferior; la tarjeta de entrada pendiente con «Pendiente: falta la explicación y las etiquetas» y el enlace «Completar»; el icono «Editar» (lápiz). |
| `H75-Editar-movil`, `H75-EditarEnClase-movil` ([#76](https://github.com/reinalx/mic-lessoner/issues/76)) | Título «Editar entrada», el mismo formulario que «Nueva entrada» con sus valores y el botón «Guardar cambios». El campo «Clase» que aparece arriba es de #75. |
| `H75-Dialogo-escritorio` (#76) | En escritorio, «Cancelar» y el botón principal al pie del diálogo, con la pista de Enter. |
| `H19-Completar-movil` ([#20](https://github.com/reinalx/mic-lessoner/issues/20)) | «Completar pendientes» usará este formulario: frase en solo lectura, «Explicación» y «Etiquetas», «Saltar» y «Guardar y siguiente». De aquí sale que la lógica de edición no dependa de la hoja. |

Lo que #36 tiene que decidir está en «Open Questions»; los textos nuevos son provisionales.

### Contrato de API (de reinalx/mic-lessoner#37, change `37-editar-entrada`)

La SPA usa exactamente este contrato y no lo redefine: se sincroniza con `npm run api:sync` desde la rama
`feat/37-editar-entrada` de `mic-lessoner`.

| Operación | Petición | Respuestas que trata la SPA |
|---|---|---|
| `PATCH /api/entries/{id}` (`editEntry`) | `EditEntryRequest { originalText? (1..500), correctedText? (1..500), explanation? (≤ 2000, anulable) }` | `200` `Entry` · `400` `VALIDATION_ERROR` con `errors[].field` · `401` `UNAUTHENTICATED` / `SESSION_EXPIRED` · `403` `ACCESS_DENIED` · `404` `ENTRY_NOT_FOUND` · `500` |

- Un campo ausente (o `null`) conserva su valor. `explanation` vacía quita la explicación.
- La respuesta es la `Entry` de #28 (`id`, frases, `explanation: string | null`, `pending`, `occurredAt`, `createdAt`,
  `updatedAt`). `pending` lo calcula el servidor y es la fuente de verdad.
- El `PATCH` es idempotente: repetirlo no cambia nada más, así que no lleva clave de idempotencia.
- No hay `GET /api/entries/{id}` (es de #63): la edición se abre con la `Entry` que ya tiene la lista.

## Goals / Non-Goals

**Goals:**
- Reutilizar los campos de «Nueva entrada» y separar la lógica de edición de su presentación, para que «Completar
  pendientes» (#19), las etiquetas (#45) y la clase (#75) se añadan sin rehacerla.
- Que cancelar no deje rastro y que un fallo no haga perder lo editado mientras la hoja siga abierta.

**Non-Goals:**
- Borrador en el dispositivo para la edición (lo tiene el registro de #9 porque allí se apunta deprisa en clase).
- Pedir la entrada al servidor al abrir el formulario.

## Decisions

### 1. Estructura dentro de `entries`

```
src/features/entries/
├── api/entriesApi.ts            # + editEntry(id, request): Entry
├── model/entryEdit.ts           # draftFromEntry(entry), toEditRequest(entry, draft), missingToComplete(draft)
├── model/saveFailure.ts         # + notFound (404 ENTRY_NOT_FOUND)
├── hooks/useEditEntry.ts        # useMutation sobre editEntry
├── hooks/useEntryEditor.ts      # borrador desde la entrada, errores, cambios, envío y fallo
├── components/EntryFields.tsx   # PhraseFields + ExplanationField, extraídos de EntryForm
├── components/EntryForm.tsx     # (de #9) pasa a usar EntryFields, sin cambiar su comportamiento
├── components/EditEntryForm.tsx # EntryFields, «Pendiente: falta…», avisos, «Cancelar» y «Guardar cambios»
├── components/EditEntrySheet.tsx
├── components/EditEntryButton.tsx
├── testing/entriesHandlers.ts   # + handlers de la edición
└── index.ts                     # + EditEntryButton, EditEntrySheet, useEntryEditor, ExplanationField
```

- `draftFromEntry(entry)`: `EntryDraft` con los valores de la entrada (`explanation` `null` → `''`).
- `toEditRequest(entry, draft)`: compara cada campo ya recortado con el de la entrada (con `null` igual a `''`) y
  devuelve solo los que cambian, o `null` si no cambia nada. Una explicación vaciada va como `explanation: ''`.
- `missingToComplete(draft)`: lo que le falta al borrador para estar completo; hoy `['explanation']` si está en blanco.
  El indicador «Pendiente: falta la explicación» sale de aquí, en vivo, mientras se escribe. Que la entrada esté o no
  pendiente lo decide siempre el `pending` del servidor; esta función solo explica qué falta, y #45 le añadirá las
  etiquetas.
- `saveFailure` gana `notFound` para `404 ENTRY_NOT_FOUND`; las demás clases (`invalid`, `offline`, `unexpected`) se
  reutilizan tal cual.

### 2. Lógica reutilizable: `useEntryEditor`

`useEntryEditor(entry, { onSaved, onGone })` devuelve el borrador y `setField`, los errores por campo, `hasChanges`,
`saving`, el último fallo y `submit(): Promise<Entry | undefined>`. Al enviar:

1. Si `draftErrors(draft)` tiene errores, los muestra, lleva el foco al primero y para.
2. `request = toEditRequest(entry, draft)`; si es `null`, resuelve con la entrada sin llamar a la API.
3. `useEditEntry` (`networkMode: 'always'`, como el registro, para que sin red falle al momento) llama a
   `editEntry(entry.id, request)`.
4. Con `200`: llama a `invalidateDependentQueries(queryClient, 'entries')` (el mecanismo de #32, sin esperar la
   invalidación), después a `onSaved(saved, { completed })` con `completed = entry.pending && !saved.pending`, y
   resuelve con la entrada guardada.
5. Con `400`, marca los campos de `errors[].field`. Con red caída o error del servidor, guarda el fallo y conserva el
   borrador; volver a enviar repite el mismo cálculo, así que manda el mismo cuerpo. Con `404`, llama también a
   `invalidateDependentQueries(queryClient, 'entries')`, para que la entrada desaparezca de las listas, y a `onGone()`.

- No depende de la hoja: «Completar pendientes» de #19 lo usará con su propia presentación (frase en solo lectura,
  `ExplanationField`, etiquetas, «Saltar» y «Guardar y siguiente») y avanzará cuando `submit()` resuelva. El componente
  que lo use se monta con `key={entry.id}`, así que cada entrada empieza con su borrador limpio.
- Con #45, `EntryDraft` gana `tagIds`, y `toEditRequest` y `missingToComplete` las tienen en cuenta. Con #75, el campo
  «Clase».

### 3. Formulario y hoja

- `EntryFields` es lo que hoy pinta `EntryForm` de #9: «Lo que dije» y «Cómo se dice» (`TextField` `phrase`,
  `lang="en"`, sin autocorrección, `maxLength={500}`, Intro que pasa al siguiente campo y, en «Cómo se dice», envía) y
  la explicación plegable (`TextArea`, `maxLength={2000}`). Recibe el borrador, los errores, si la explicación empieza
  desplegada y a qué campo va el foco. `EntryForm` (registro) y `EditEntryForm` lo usan igual; los tests de #9 tienen
  que seguir en verde.
- `EditEntryForm`:
  - arriba, si `missingToComplete(draft)` no está vacío, el aviso «Pendiente: falta la explicación» con el tono
    `pending` del `Badge`;
  - la explicación desplegada si la entrada tiene una o si se abre en modo «completar»; el foco va a «Lo que dije» o, en
    modo «completar», a la explicación;
  - al pie, «Cancelar» (`secondary`) y «Guardar cambios» (`primary`, con `loading` y «Guardando…»). Con un fallo, el
    principal pasa a «Reintentar»;
  - los avisos de fallo, uno a la vez, encima de los botones, como en #9:

  | Origen | Aviso | Rol |
  |---|---|---|
  | Red (`TypeError`) | «Sin conexión. Los cambios no se han guardado, pero siguen aquí.» | `alert` |
  | `5xx`, `403` u otro | «No se han podido guardar los cambios. Inténtalo de nuevo.» | `alert` |
  | `400 VALIDATION_ERROR` | Errores en sus campos | — |
  | `404 ENTRY_NOT_FOUND` | Cierra; aviso «Esta entrada ya no existe.» (`useToast`) | — |
  | `401` | — (lo trata `createQueryClient`) | — |

- `EditEntrySheet({ entry, mode, onClose })` usa el `Sheet` de `shared/ui` con el título «Editar entrada». Mientras
  guarda, ignora `onClose` («Cancelar», «Cerrar», Escape y el fondo no cierran a medias). Al guardar con éxito cierra y
  muestra «Cambios guardados.» o «Entrada completada.» con `useToast`; sin cambios, cierra sin aviso.
- `EditEntryButton({ entry, variant })`: `variant="edit"` es un botón de solo icono (`edit`, 44 × 44 px) con nombre
  accesible «Editar entrada»; `variant="complete"` es el enlace de texto «Completar» de la tarjeta pendiente. Monta
  `EditEntrySheet` solo mientras está abierto, así que cada apertura parte de los valores guardados y cancelar descarta
  lo editado sin más lógica.
- La ruta no cambia: igual que «Nueva entrada», la edición es una hoja sobre la pantalla actual.

### 4. Acceso en la clase en curso

En la lista de entradas de reinalx/spa-lessoner#6, cada tarjeta (móvil) y cada fila (escritorio) lleva
`<EditEntryButton entry={entry} />`, y las pendientes, además, `<EditEntryButton entry={entry} variant="complete" />`
en su aviso de pendiente. La lista se refresca sola tras editar porque `useEntryEditor` llama a
`invalidateDependentQueries(queryClient, 'entries')` y, según la regla de #32, la consulta de la clase en curso de #6
declara `meta: { dependsOn: ['entries'] }`. Este change no añade otro mecanismo de refresco.

### 5. Tests y mocks

- `entriesHandlers` gana, tipados con `schema.d.ts`: `edited` (`200` con la entrada de partida más los cambios de la
  petición, `pending` calculado como el servidor, y captura de la petición), `editInvalid(fields)` (`400`),
  `editNotFound` (`404`), `editOffline` (`HttpResponse.error()`), `editServerError` (`500`) y `editSessionExpired`
  (`401`).
- Tests unitarios de `entryEdit` (`draftFromEntry`, `toEditRequest` con cada campo, espacios, explicación vaciada y sin
  cambios, `missingToComplete`) y de `saveFailure` (`notFound`).
- Tests de componentes con Testing Library, `user-event` y MSW sobre `EditEntryButton` (que abre la hoja), uno por
  escenario de `specs/entries/spec.md`, y una prueba de pantalla de la clase en curso que edita una entrada y ve el
  cambio en la lista.

## Risks / Trade-offs

- [Sin diseño de #36] Lo visual se apoya en el sistema base y en #76 y #20, y los textos nuevos son provisionales. →
  Lo que #36 decida de «Open Questions» se incorpora antes de implementar o en una `[FE]` posterior; `useEntryEditor`
  no depende de ello.
- [Depende de dos changes sin implementar] Necesita el formulario de #9 y la lista de #6. → PR apilada sobre la rama de
  #6. Si al empezar #6 aún no tiene rama, los grupos de tareas 1 a 3 pueden ir en una PR sobre
  `feat/9-registro-rapido` (`Part of #12`) y los grupos 4 y 5 en otra encima de la de #6 (`Closes #12`).
- [Refrescos de otras features] Si la consulta de la lista de #6 no declara `meta: { dependsOn: ['entries'] }`, la
  edición se guarda pero la lista no cambia hasta recargar. → Es la regla de #32; lo prueba la tarea 4.1.
- [`dependentQueries.ts` aún no existe] Lo crea #11, también sin implementar. → La primera de #11 y #12 que se
  implemente lo crea tal como lo define `11-anadir-y-refrescar` (su design.md §1), y la otra lo usa.
- [Se pierde lo editado si caduca la sesión] Un `401` lleva al acceso y la hoja se desmonta. → Con sesiones de 30 días
  es raro; guardar borradores de edición queda fuera de alcance.
- [Regla de «pendiente» en dos sitios] `missingToComplete` repite en la SPA la regla del servidor para decir qué
  falta. → Solo sirve de pista; el distintivo y «Entrada completada.» salen del `pending` del servidor. #45 actualiza
  las dos a la vez.
- [Detalle y tabla sin acceso] El alcance de la issue nombra «detalle, tabla y sesión», pero el detalle (#61) y la tabla
  (#52) aún no existen. → `EditEntryButton` queda exportado para que los pongan reinalx/spa-lessoner#20 y
  reinalx/spa-lessoner#17.

## Open Questions

Para el diseño de #36; ninguna cambia la lógica, el contrato ni los tests de envío y fallos:

1. **Acceso en una entrada no pendiente**: ¿un botón con el lápiz «Editar entrada» en la tarjeta y en la fila (como se
   propone), tocar la tarjeta entera (que quizá abra el detalle de #61) o un menú ⋮?
2. **Explicación**: ¿desplegada solo si la entrada tiene una o al entrar por «Completar» (como se propone), o siempre
   visible al editar?
3. **Qué falta**: ¿«Pendiente: falta la explicación» arriba del formulario (como se propone), junto al campo, o nada?
   ¿Y cómo se dirá cuando falten también las etiquetas (#45)?
4. **Botones**: ¿«Cancelar» y «Guardar cambios» al pie también en móvil (como se propone), o en móvil solo la ✕ y
   «Guardar cambios», como en `H75-Editar-movil`?
5. **Cancelar con cambios**: ¿se descartan sin preguntar (como se propone) o se pide confirmación?
6. **Fecha**: ¿se muestra en el formulario, solo lectura («Apuntada el mar 13 oct a las 18:14»), o no se muestra (como
   se propone)?
7. **Confirmación**: ¿«Cambios guardados.» y «Entrada completada.» en un aviso (como se propone)? ¿Y si sigue pendiente
   tras guardar?
8. **Sin cambios**: ¿«Guardar cambios» cierra sin enviar (como se propone) o está desactivado hasta que haya cambios?
9. **Entrada borrada**: ¿basta con «Esta entrada ya no existe.»?
