## Why

«Lo que dije» y «Cómo se dice» son `<input>` de una línea. En el diálogo de escritorio miden unos 250 px y van uno al lado del otro, así que de una frase de 104 caracteres solo se ve el final. Son el contenido principal de la app y hay que poder leerlos enteros mientras se escriben.

- Issue: reinalx/spa-lessoner#66 (tarea técnica, sin historia de usuario).
- Diseño: reinalx/mic-lessoner#127, mesas `H127-Formulario-movil`, `H127-Desplegado-movil`, `H127-Dialogo-escritorio` y `H127-DialogoDesplegado-escritorio`.

## What Changes

- **Las frases pasan a campos de varias líneas** que crecen con el texto, de 1 a 4 líneas, y a partir de ahí hacen scroll por dentro. Van en Literata, como en la lista.
- **Las frases van lo primero del formulario**, una debajo de otra y a todo el ancho.
  - En la hoja móvil, Error/Mejora y Clase pasan debajo.
  - En el diálogo de escritorio, Error/Mejora y Clase van debajo, en una misma fila.
- **Las frases no admiten saltos de línea**: Intro sigue pasando al siguiente campo o guardando, y al pegar, los saltos se convierten en espacios.
- **Hoja y diálogo con alto máximo**: el contenido hace scroll y el pie («Guardar», o «Cancelar» y «Guardar») queda fijo. El diálogo de escritorio va anclado arriba, para que al crecer se alargue hacia abajo sin saltar.
- **Cambios en el diálogo de escritorio**:
  - recupera «Cerrar» (✕) con el tooltip «Cerrar (Esc)»;
  - «Guardar» deja de llevar la tecla «Enter» dibujada, que pasa al tooltip;
  - el selector de tipo pierde los puntos de color.
- Afecta a todos los formularios que usan `EntryPhraseFields`: nueva entrada (hoja y diálogo), editar y el formulario fijo de la clase en curso.

## Capabilities

### New Capabilities
<!-- ninguna -->

### Modified Capabilities
- `entries`, requisitos modificados:
  - «Campos de la entrada», «Guardar desde el teclado», «Elegir si la entrada es un error o una mejora» y «Formulario de una mejora».
  - «Diálogo «Nueva entrada» de escritorio» y «Formulario fijo de entrada».
  - «Nueva entrada con una clase en curso», «Campo «Clase» al registrar sin clase en curso» y «Cambiar el tipo al editar»: el campo «Clase» y el selector de tipo pasan bajo las frases.

  Además, se añade «Formulario con alto máximo».

## Fuera de alcance

- La transición de altura al desplegar la explicación y las etiquetas: va en reinalx/spa-lessoner#67.
- El estilo neutro de las etiquetas y la etiqueta seleccionada: van en reinalx/spa-lessoner#68.
- «Empezar una clase ahora» en el selector de clase: va en reinalx/spa-lessoner#68.

## Impact

- `src/shared/ui/TextField.tsx` (variante de frase de varias líneas) y su CSS.
- `src/features/entries/components/EntryPhraseFields.tsx` y su CSS, `EntryForm.tsx`, `EditEntryForm.tsx`, `InlineEntryForm.tsx` y `EntryTypeSelector.tsx`.
- `src/shared/ui/Sheet.tsx` y su CSS (alto máximo y pie fijo), y el diálogo de escritorio de «Nueva entrada».
- Sin cambios de API.
