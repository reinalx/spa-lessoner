## Context

- `EntryPhraseFields` pinta las frases con `TextField` en modo `phrase`, que es un `<input>`. `TextField` ya tiene una rama `<textarea>` (`multiline`) para la explicación.
- `sideBySide` pone las frases en dos columnas en el diálogo de escritorio y en el formulario fijo.
- `moveToCorrected` y `keepOnCorrected` gestionan Intro.
- La hoja (`Sheet`) y el diálogo crecen sin límite. El diálogo de escritorio de «Nueva entrada» lleva el selector de tipo en la cabecera y `<kbd>Enter</kbd>` en «Guardar».

## Goals / Non-Goals

**Goals:**
- Frases legibles enteras, con el mismo comportamiento de teclado de ahora.

**Non-Goals:**
- Animar el crecimiento o el despliegue (reinalx/spa-lessoner#67).
- Cambiar la validación o los límites de longitud.

## Decisions

- **`<textarea>` con `field-sizing: content`.** Las frases pasan a `<textarea rows={1}>` con `field-sizing: content`, `min-height` de una línea y `max-height` de cuatro (`calc(4lh + padding)`), con `resize: none` y `lang="en"`.
  - Fallback donde no exista `field-sizing` (`CSS.supports('field-sizing', 'content')` falso, como en Safari iOS si aún no lo trae): un hook `useAutoGrow` que ajusta `style.height` a `scrollHeight` en cada `input`, con el mismo tope.
  - Alternativa descartada: un `contenteditable`. Complica el valor controlado, la validación y la accesibilidad.
- **Sin saltos de línea.** `onKeyDown` en las frases intercepta Enter (`preventDefault`) y conserva `moveToCorrected` y `keepOnCorrected`. `onChange` normaliza con `value.replace(/\s*\n\s*/g, ' ')`, que cubre el pegado y el dictado. `enterKeyHint` no cambia.
- **Orden y disposición.** `EntryPhraseFields` deja de usar `sideBySide` para las frases: siempre van apiladas.
  - El selector de tipo deja la cabecera del diálogo y pasa a una fila `TypeAndClassRow` (flex con wrap) bajo las frases, junto al slot de clase.
  - En la hoja móvil, el selector va bajo las frases y encima de la clase.
  - El formulario fijo de la clase en curso también apila las frases.
- **Alto máximo.** `Sheet` gana una estructura de cabecera, cuerpo con scroll y pie fijo.
  - Hoja: `max-height: calc(100dvh - 48px)`.
  - Diálogo de «Nueva entrada»: `align-items: flex-start`, `padding-top: 56px` y `max-height: calc(100dvh - 80px)`.
- **Atajos y puntos.** Se quita `<kbd>` de «Guardar» en `EntryForm` (pasa a `title`) y los puntos de color de `EntryTypeSelector`. El diálogo recupera el botón «Cerrar» con `title="Cerrar (Esc)"`.

## Risks / Trade-offs

- [`field-sizing` no está en todos los navegadores.] → Fallback con `useAutoGrow`, probado con jsdom y a mano en Safari iOS.
- [Un `textarea` puede recibir saltos de línea por caminos raros, como el dictado o un autocompletado.] → La normalización está en `onChange` y además en `toRequest`, antes de enviar.
- [Los tests buscan `input` por su rol `textbox`.] → `textarea` tiene el mismo rol, así que hay pocos tests que cambiar.
