## Why

La historia [reinalx/mic-lessoner#29](https://github.com/reinalx/mic-lessoner/issues/29) pide elegir, al registrar, si
una entrada es un error o una mejora (una frase correcta pero mejorable), distinguirlas en listados y detalle y poder
cambiar el tipo después. Hoy la SPA pinta toda entrada como «Error» (`entryKind`) y ningún formulario permite elegir.
Esta subtarea, [reinalx/spa-lessoner#10](https://github.com/reinalx/spa-lessoner/issues/10), lo implementa sobre el
contrato de [reinalx/mic-lessoner#31](https://github.com/reinalx/mic-lessoner/issues/31) (change `31-registrar-mejora`).

Sigue la propuesta funcional acordada (v2, `<!-- functional-brief: 29 -->`) y el diseño aprobado en
[reinalx/mic-lessoner#30](https://github.com/reinalx/mic-lessoner/issues/30) (decisiones `<!-- design: 30 -->`,
iteraciones 1 y 2), página **#29 Registrar una mejora** del canvas
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h29): mesas `H29-Hoja-movil`
(estados `error`, `mejora`, `editar`), `H29-Mejora-movil`, `H29-Editar-movil`, `H29-Dialogo-escritorio` (estados
`error`, `mejora`), `H29-Mejora-escritorio` y `H29-ClaseEnCurso-escritorio` (`H16-Clase-escritorio` con `conSelector` y
`tipo`).

## What Changes

- Selector segmentado **«Error | Mejora»** (`role="radiogroup"`, «Tipo de entrada»), con «Error» marcado por defecto:
  - hoja «Nueva entrada» (móvil): arriba del formulario, encima del campo «Clase»;
  - diálogo «Nueva entrada» (escritorio, desde 900 px): a la derecha de la cabecera, en el sitio de la ✕;
  - formulario fijo «Nueva entrada» de la clase en curso (escritorio): junto a su título;
  - «Editar entrada»: en móvil arriba del formulario, como en «Nueva entrada»; en escritorio, en la cabecera.
- Con «Mejora» elegida: texto de ayuda «Era correcta, pero se puede decir de forma más natural.» bajo la cabecera (o
  bajo el selector en móvil) y el segundo campo se llama «Cómo sonaría más natural» en lugar de «Cómo se dice».
  Cambiar de tipo no borra nada de lo escrito.
- El tipo se envía al registrar y, si cambia, al editar. Tras guardar, la siguiente entrada vuelve a «Error», también en
  el formulario fijo de la clase en curso.
- **Diálogo «Nueva entrada» de escritorio** rehecho como `H29-Dialogo-escritorio` (el de #75 sin ✕): frases una junto a
  la otra, campo «Clase» debajo, y al pie «Añadir explicación y etiquetas» a la izquierda y «Cancelar» y «Guardar»
  (`Enter`) a la derecha. Se cierra con «Cancelar» o `Esc`. Hoy no tiene «Cancelar»: se añade como está dibujado.
- **Distintivo y frase original** según el tipo en todas las listas que ya pintan entradas (tarjeta y tabla de la clase,
  y las que vengan con #17 y #61): Error = distintivo naranja «Error» y frase tachada en rojo; Mejora = distintivo azul
  «Mejora» y frase en gris sin tachar. La parte corregida, con el marcador amarillo en los dos.
- Contadores «N errores · N mejoras» de la clase en caché al cambiar el tipo de una entrada.
- Contrato sincronizado (`npm run api:sync`) con `type` en `Entry`, `RegisterEntryRequest` y `EditEntryRequest`, y
  mocks MSW con el tipo.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas` y
  `24-asignar-clase-entrada`): elegir y cambiar el tipo, el diálogo de escritorio de #75 y el tratamiento visual por
  tipo. Solo añade requisitos (`ADDED`).
- `class-sessions` (de `6-entradas-clase-activa`): el formulario fijo de la clase en curso con el selector y los
  contadores al cambiar el tipo (`ADDED`).

## Impact

- **Código** (`src/features/entries`): `EntryTypeSelector` y `EntryTypeHint` nuevos; `entryKind`, `entryDraft`,
  `entryEdit`, `draftStorage` (versión 3), `useEntryCapture`, `useEntryEditor`, `EntryPhraseFields`, `EntryForm`,
  `NewEntrySheet`, `EditEntryForm`, `EditEntrySheet`, `InlineEntryForm`, `EntryPhrases`, `EntryTable`, `index.ts` y
  `testing/entriesHandlers`. `src/shared/ui/Sheet` gana cabecera con contenido propio y el ancho de 560 px.
  `src/features/class-sessions/model` ajusta los contadores en caché.
- **API**: `src/shared/api/openapi.yml` y `schema.d.ts` regenerados con `npm run api:sync` sobre la rama de mic#31.
- **Dependencias**: necesita el contrato de mic#31 (su primer commit). Mientras no esté en `main`, se desarrolla contra
  MSW. #17 (`EntryLogCard`) y #61 (detalle y su modo edición) reutilizan `entryKind` y `EntryTypeSelector`: si alguna
  llega antes, se apila sobre esta o la reutiliza al rebasar.

## Fuera de alcance

- Filtrar por tipo: #55 (reinalx/spa-lessoner#18).
- Métricas desglosadas por tipo.
- El modo edición del detalle (#61, reinalx/spa-lessoner#20): pone allí `EntryTypeSelector`; este change solo lo deja
  exportado.
- La hoja «Nueva entrada» de móvil y «Editar entrada» conservan el resto de su forma actual (etiquetas a la vista,
  decidido en #15; «Cancelar» y aviso de pendiente de #12): #29 solo añade el selector, el texto de ayuda y la etiqueta
  del segundo campo.
