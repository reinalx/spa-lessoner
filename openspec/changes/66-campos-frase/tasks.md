## 1. Campo de frase de varias líneas

- [x] 1.1 Variante `phrase` de `TextField` como `<textarea rows={1}>` con `field-sizing: content`, de 1 a 4 líneas y `resize: none`, más el hook `useAutoGrow` de fallback. Tests: el rol sigue siendo `textbox` con `lang="en"`, `autocorrect="off"`, `spellcheck="false"` y `autocomplete="off"`, y el fallback ajusta la altura.
- [x] 1.2 Normalizar los saltos de línea en `onChange` y en `toRequest`, e interceptar Enter sin romper `moveToCorrected` y `keepOnCorrected`. Tests: Intro pasa a «Cómo se dice», Intro en «Cómo se dice» guarda, y pegar «a⏎b» deja «a b».

## 2. Orden y disposición

- [x] 2.1 `EntryPhraseFields`: frases siempre apiladas, sin `sideBySide`. Verificar a 390 px y en escritorio (`H127-Formulario-movil` y `H127-Dialogo-escritorio`).
- [x] 2.2 Hoja móvil: el selector de tipo va bajo las frases y encima de la clase, y la ayuda de «Mejora» bajo el selector. Test del orden en el DOM.
- [x] 2.3 Diálogo de escritorio: selector y clase en una fila bajo las frases, la ayuda de «Mejora» debajo, «Cerrar» con tooltip y sin el selector en la cabecera. Tests de los escenarios «Diálogo de escritorio» y «Selector en la cabecera en escritorio».
- [x] 2.4 Formulario fijo de la clase en curso y «Editar entrada»: las mismas frases apiladas. Verificar con sus tests y en el navegador.

## 3. Alto máximo y pie fijo

- [x] 3.1 `Sheet` con cabecera, cuerpo con scroll y pie fijo, y `max-height: calc(100dvh - 48px)`. Verificar a 390 × 844 con dos frases de cuatro líneas, la explicación y las etiquetas: «Guardar» sigue a la vista (`H127-Desplegado-movil`).
- [x] 3.2 Diálogo de «Nueva entrada» anclado a 56 px, con `max-height` y el pie fijo. Verificar que al desplegar la explicación su borde superior no se mueve (`H127-DialogoDesplegado-escritorio`).

## 4. Limpieza del formulario

- [x] 4.1 Quitar `<kbd>Enter</kbd>` de «Guardar» (pasa a `title="Guardar (Enter)"`) y los puntos de color de `EntryTypeSelector`. Test: no hay `<kbd>` en el formulario.

## 5. Cierre

- [x] 5.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde. Comprobar a 390 px, incluido Safari iOS (o el simulador), y en escritorio.
