## Context

- `main` ya tiene:
  - `entryKind(entry)` (`model/entryKind.ts`), que hoy devuelve siempre `'error'` y es el único sitio que decide el
    tipo. Lo usan `EntryPhrases` (tarjeta), `EntryTable`, `withSavedEntry` y `countWord`/`countLabel` de
    `class-sessions`.
  - `EntryKindBadge` y `Badge` con los tonos `error` e `improvement`; tokens `--color-error` (#c2410c),
    `--color-improvement` (#1d4ed8), `--color-ink-soft` (#5b616e), `--color-paper` (#f4f5f7), `--color-line`
    (#e2e4e9) y `--color-surface`.
  - `EntryPhrases` y `EntryTable` pintan siempre la frase original dentro de `<del>`, también para una mejora: solo
    cambia el color (`.improvement`).
  - `EntryForm` (hoja «Nueva entrada»): `renderClassField` arriba, `EntryPhraseFields` (frases una bajo otra, «Añadir
    explicación» y `TagPicker` siempre a la vista) y «Guardar» a todo el ancho. Desde 900 px el `Sheet` es un diálogo
    centrado de 520 px con la misma cabecera (título y ✕) y el mismo contenido: no coincide con `H75-Dialogo-escritorio`.
  - `InlineEntryForm` (formulario fijo de la clase en curso, escritorio): cabecera con título y aviso, frases una junto
    a la otra, «Añadir explicación y etiquetas» y «Guardar» con `Enter` (`trailing` de `EntryPhraseFields`).
  - `EditEntryForm`/`EditEntrySheet`: aviso de pendiente, `renderClassField`, frases, explicación, etiquetas, «Cancelar»
    y «Guardar cambios».
  - `useEntryCapture` (alta, borrador en `localStorage` versión 2, `handleSaved` vuelve a `emptyDraft` conservando la
    clase) y `useEntryEditor` (`draftFromEntry`, `toEditRequest` con solo lo que cambia).
  - `useMediaQuery(DESKTOP_QUERY)` (`(min-width: 900px)`) y `setViewport` en los tests.
- Contrato de mic#31 (change `31-registrar-mejora`), que se usa tal cual:

| Operación | Cambio |
|---|---|
| `Entry` (todas las respuestas que devuelven entradas) | `type: 'ERROR' \| 'IMPROVEMENT'`, obligatorio |
| `POST /api/entries` (`registerEntry`) | `type?: EntryType \| null`; ausente o `null` = `ERROR`. El tipo cuenta en la huella de idempotencia |
| `PATCH /api/entries/{id}` (`editEntry`) | `type?: EntryType \| null`; ausente o `null` = conservar |
| Errores | Sin códigos nuevos: `type` desconocido → `400 VALIDATION_ERROR` (`field` `type`), que la SPA nunca provoca |
| `ClassSessionEntries`, `ClassSessionSummary`, `ClassSessionOverview` | `errorCount` e `improvementCount` ya cuentan por tipo |

- Diseño: mesas de la página h29 (ver proposal.md) y `<!-- design: 30 -->` (iteraciones 1 y 2). Las medidas de abajo
  salen literalmente de esas mesas.

## Goals / Non-Goals

**Goals:**
- Un único componente de selector para todos los formularios (y para el modo edición de #61).
- Que el tipo se decida solo en `entryKind` para pintar y solo en el borrador para enviar.
- Trasladar al pie de la letra `H29-*`: textos, posiciones, colores y medidas.

**Non-Goals:**
- Cambiar la hoja de móvil o «Editar entrada» más allá del selector, el texto de ayuda y la etiqueta (ver proposal.md,
  Fuera de alcance).
- Filtros por tipo (#55).

## Decisions

### 1. Piezas

```
src/features/entries/
├── components/EntryTypeSelector.tsx (+ .module.css)  # radiogroup «Tipo de entrada», tamaños large / compact
├── components/EntryTypeHint.tsx                      # «Era correcta, pero se puede decir de forma más natural.»
├── components/EntryPhraseFields.tsx   # etiqueta del segundo campo según el tipo; hueco beforeActions
├── components/EntryForm.tsx           # selector y ayuda en móvil; disposición de escritorio (§4)
├── components/NewEntrySheet.tsx       # cabecera de escritorio con el selector, sin ✕, ancho 560
├── components/EditEntryForm.tsx, EditEntrySheet.tsx   # selector arriba (móvil) o en la cabecera (escritorio)
├── components/InlineEntryForm.tsx     # selector junto al título y ayuda
├── components/EntryPhrases.tsx, EntryTable.tsx        # <del> solo para errores
├── model/entryKind.ts                 # lee entry.type
├── model/entryDraft.ts, entryEdit.ts, draftStorage.ts # tipo en el borrador, versión 3
├── hooks/useEntryCapture.ts, useEntryEditor.ts        # changeType
└── index.ts                           # + EntryTypeSelector, EntryTypeHint, type EntryType

src/shared/ui/Sheet.tsx (+ .module.css)  # headerAside, headerNote, showClose, size 'wide'
src/features/class-sessions/model/classSessionEntries.ts, classSessionSummary.ts  # contadores al cambiar el tipo
```

### 2. Modelo

- `EntryType` = `components['schemas']['EntryType']` (`'ERROR' | 'IMPROVEMENT'`), exportado desde `entriesApi.ts`.
- `entryKind(entry)` = `entry.type === 'IMPROVEMENT' ? 'improvement' : 'error'`. `EntryKind` sigue siendo el tipo de
  presentación (tonos de `Badge`, clases CSS, `countWord`), así #17 y #61 lo heredan sin cambios.
- `EntryDraft` gana `type: EntryType` (`'ERROR'` en `emptyDraft`). `toRequest` envía siempre `type` (el servidor trata
  `ERROR` y ausente igual, así que es indiferente para la idempotencia y deja el cuerpo explícito). `sameContent`
  compara el tipo: cambiarlo tras un fallo usa una clave nueva, como pasa con el texto.
- `handleSaved` ya vuelve a `emptyDraft` conservando solo la clase: el tipo vuelve a `ERROR` sin código nuevo. Se
  añade un test que lo fija, para la hoja y para el formulario fijo.
- `draftStorage` versión 3 con `type`; las versiones 1 y 2 se leen con `type: 'ERROR'`. Un valor que no sea `ERROR` ni
  `IMPROVEMENT` invalida el borrador, como hoy un texto que no es cadena.
- `draftFromEntry` toma `entry.type`; `toEditRequest` añade `type` solo si cambia.
- `useEntryCapture` y `useEntryEditor` ganan `changeType(type)`, que solo toca `type` (no borra lo escrito) y, en el
  alta, quita el aviso «Guardada».

### 3. `EntryTypeSelector`

Props: `value: EntryType`, `onChange(type)`, `size: 'large' | 'compact'`, `disabled?` (mientras se guarda, como el
campo «Clase»).

- `div role="radiogroup" aria-label="Tipo de entrada"` con dos `button type="button" role="radio" aria-checked`:
  «Error» y «Mejora», cada uno con un punto `aria-hidden` de 8×8 px y radio completo, `--color-error` y
  `--color-improvement` siempre (marcado o no).
- Teclado de grupo de opciones: solo la marcada es tabulable (`tabIndex` 0/-1); flechas izquierda/derecha (y
  arriba/abajo) marcan la otra y le pasan el foco; Espacio o Intro marcan la enfocada. Intro no envía el formulario.
- Contenedor: fondo `--color-paper`, `padding: 4px`, `gap: 4px`, rejilla de dos columnas iguales.
- Opción marcada: fondo `--color-surface`, `box-shadow: 0 1px 2px rgb(22 24 29 / 0.12), 0 0 0 1px var(--color-line)`,
  color `--color-error` («Error») o `--color-improvement` («Mejora»). Sin marcar: fondo transparente, sin sombra,
  `--color-ink-soft`. Texto `font-weight: 700`, `gap: 8px` entre punto y texto.
- `large` (hoja de móvil, `H29-Hoja-movil`): `display: grid` a todo el ancho, radio 14; opciones de alto mínimo 44 px,
  radio 10, 15 px.
- `compact` (cabeceras de escritorio, `H29-Dialogo-escritorio` y `H16-Clase-escritorio` con `conSelector`):
  `inline-grid`, radio 12; opciones de alto mínimo 36 px, `padding: 0 14px`, radio 9, 14 px.

`EntryTypeHint`: `p` de 14/20 px en `--color-ink-soft` con el texto literal; lo pinta quien lo coloca, solo si el tipo
es `IMPROVEMENT`, con el margen de cada mesa (§4–§6).

### 4. Hoja «Nueva entrada» (móvil) y diálogo (escritorio)

`NewEntrySheet` decide la disposición con `useMediaQuery(DESKTOP_QUERY)` y se la pasa a `EntryForm` (`layout:
'sheet' | 'dialog'`). El estado del tipo vive en `useEntryCapture`, así que cambiar de disposición al redimensionar no
pierde nada.

- **Móvil** (`H29-Hoja-movil`, estados `error` y `mejora`; `H29-Mejora-movil`): `Sheet` como hoy (asa, título, ✕). El
  formulario empieza por `EntryTypeSelector size="large"` y, con mejora, `EntryTypeHint` con `margin: -6px 4px 0`
  (queda a 8 px del selector); después el campo «Clase» y el resto como hoy (frases una bajo otra, «Añadir
  explicación», etiquetas y «Guardar» a todo el ancho).
- **Escritorio** (`H29-Dialogo-escritorio`, estados `error` y `mejora`; `H29-Mejora-escritorio`):
  - `Sheet size="wide"`: `width: min(560px, calc(100% - 48px))`, `margin: 72px auto auto` (a 72 px del borde superior,
    centrado en horizontal), `padding: 24px`, `gap: 16px`, radio 16 y la sombra actual del diálogo.
  - Cabecera: `showClose={false}` y `headerAside={<EntryTypeSelector size="compact" />}`: título a la izquierda y
    selector a la derecha (`justify-content: space-between`, `gap: 14px`). `headerNote={<EntryTypeHint />}` con mejora,
    bajo la fila del título a 8 px (la cabecera pasa a columna con `gap: 8px`).
  - Cuerpo: `EntryPhraseFields` con `sideBySide` (rejilla `repeat(auto-fit, minmax(min(220px, 100%), 1fr))`, `gap:
    12px`, campos de 48 px de alto y 16 px de letra), `tagsWithExplanation` («Añadir explicación y etiquetas» despliega
    explicación y etiquetas bajo las frases) y el campo «Clase» en el nuevo hueco `beforeActions`, justo antes del pie.
  - Pie (`trailing`): «Añadir explicación y etiquetas» a la izquierda (mientras está plegado) y, a la derecha con `gap:
    10px`, «Cancelar» (`Button variant="secondary"`, alto 44, `padding: 0 18px`) y «Guardar» con `<kbd>Enter</kbd>`
    (alto 44, `padding: 0 16px 0 20px`, `gap: 10px`), como el de `InlineEntryForm`. «Guardando…» y «Reintentar» como
    hoy. Los avisos (`EntryNotice`) van sobre el pie.
  - «Cancelar» llama al `onClose` de la hoja: mismo efecto que hoy la ✕ (el borrador sin guardar se conserva como
    ahora). `Esc` y el clic fuera siguen cerrando (`Sheet`).
- `Sheet` gana `headerAside?: ReactNode`, `headerNote?: ReactNode`, `showClose = true` y `size: 'wide'`. Sin esas props
  se ve igual que hoy, así que el resto de hojas no cambia.

### 5. «Editar entrada»

- **Móvil** (`H29-Editar-movil` = `H29-Hoja-movil` con `estado="editar"`): `EditEntryForm` empieza por
  `EntryTypeSelector size="large"` y `EntryTypeHint` (mismos márgenes que en el alta); después, como hoy, el aviso de
  pendiente, el campo «Clase», las frases, la explicación, las etiquetas, «Cancelar» y «Guardar cambios».
- **Escritorio** (decisión de la iteración 2, «como en Nueva entrada»): `EditEntrySheet` usa `showClose={false}`,
  `headerAside` con el selector `compact` y `headerNote` con la ayuda; el cuerpo y el ancho del diálogo no cambian
  (no hay mesa que los cambie). «Cancelar» y `Esc` lo cierran, como ya hacían.
- La etiqueta del segundo campo sigue al tipo del borrador. Guardar solo con el tipo cambiado envía `{ type }`, y si no
  cambia nada cierra sin enviar (`onUnchanged`), como hoy.

### 6. Formulario fijo de la clase en curso (`H29-ClaseEnCurso-escritorio`)

`InlineEntryForm` según `H16-Clase-escritorio` con `conSelector` y `tipo`:

- Cabecera: a la izquierda un grupo (`flex-wrap`, `gap: 8px 14px`) con el título «Nueva entrada» y
  `EntryTypeSelector size="compact"`; a la derecha, como hoy, «Se guarda en esta clase» o «Guardada. Ya puedes apuntar
  la siguiente.».
- Con mejora, `EntryTypeHint` bajo la cabecera con `margin: -4px 0 0`, y «Cómo sonaría más natural» en el segundo
  campo.
- Tras guardar vuelve a «Error» (§2) y el foco a «Lo que dije», como hoy. El borrador de su ranura (`class-session`)
  guarda también el tipo.

### 7. Ver el tipo

- `EntryPhrases` (tarjeta) y `EntryTable`: con `kind === 'error'`, la frase original va en `<del>` con
  `--color-error`; con `'improvement'`, en un texto sin tachar con `--color-ink-soft`. Así un lector de pantalla no
  anuncia «eliminado» en una mejora. `CorrectedPhrase` (marcador amarillo) no cambia.
- `EntryKindBadge` no cambia: ya pinta «Error» y «Mejora» con sus tonos.

### 8. Contadores en caché

- `withSavedEntry` ya suma al contador del tipo de la entrada guardada.
- `withEditedEntry(data, edited)`: si `entryKind` de la anterior y de la editada difieren, resta uno al contador
  anterior y suma uno al nuevo. `withKindChange(summary, previous, edited)` hace lo mismo con `errorCount` /
  `improvementCount` del resumen, junto a `withPendingChange` en `useRecordEditedEntry`.
- El refresco por `invalidateDependentQueries(queryClient, 'entries')` (#11) sigue igual: corrige cualquier otra vista
  (listado de clases, indicador) al volver del servidor.

### 9. Contrato y mocks

- `npm run api:sync` con mic-lessoner en la rama de mic#31; se commitean `openapi.yml` y `schema.d.ts`.
- `testing/entriesHandlers`: `entry()` con `type: 'ERROR'` por defecto; el `POST` simulado devuelve el `type` del
  cuerpo (`ERROR` si no viene) y el `PATCH`, el tipo enviado o el que tenía. `classSessionHandlers` cuenta
  `errorCount` e `improvementCount` por tipo.

## Risks / Trade-offs

- [El diálogo de escritorio cambia bastante respecto al de hoy] → se toca solo con `layout === 'dialog'`; los tests de
  #9, #15 y #24 en móvil no cambian, y los de escritorio se actualizan al pie nuevo («Cancelar», «Enter»).
- [Quitar la ✕ en escritorio] → se puede cerrar con «Cancelar», `Esc` y clic fuera; los tests lo cubren.
- [#17 y #61 tocan las mismas piezas] → solo leen `entryKind` y `EntryTypeSelector`; el que llegue después rebasa.
- [Mesas móviles con «Añadir explicación y etiquetas» frente a las etiquetas a la vista de #15] → fuera de alcance
  (proposal.md); no se cambia sin decisión del usuario.
