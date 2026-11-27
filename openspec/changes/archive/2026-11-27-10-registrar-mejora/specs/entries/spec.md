## ADDED Requirements

### Requirement: Elegir si la entrada es un error o una mejora
Los formularios «Nueva entrada» SHALL llevar el selector segmentado «Tipo de entrada» con dos opciones, «Error» y
«Mejora», cada una con su punto de color (naranja y azul), y «Error» SHALL estar marcado al abrirlos. Elegir una opción
SHALL costar un toque y la opción marcada SHALL verse en blanco con su color (naranja «Error», azul «Mejora») y la otra
en gris. El selector SHALL ir:
- en la hoja de móvil (menos de 900 px), arriba del formulario, bajo la cabecera y encima del campo «Clase», ocupando
  todo el ancho;
- en el diálogo de escritorio (desde 900 px), a la derecha de la cabecera, a la altura del título.

El selector SHALL ser un grupo de opciones accesible: se recorre con Tab, se cambia con las flechas y anuncia cuál está
marcada.

#### Scenario: Error por defecto en móvil
- **WHEN** a 390 px se abre «Nueva entrada»
- **THEN** bajo la cabecera se ve el selector con «Error» marcado y «Mejora» sin marcar, encima del campo «Clase»
- **AND** el segundo campo se llama «Cómo se dice»

#### Scenario: Selector en la cabecera en escritorio
- **WHEN** en escritorio se abre «Nueva entrada»
- **THEN** a la derecha del título se ve el selector con «Error» marcado, y no hay botón «Cerrar»

#### Scenario: Teclado
- **WHEN** con el foco en «Error» se pulsa la flecha derecha
- **THEN** queda marcada «Mejora» y el foco pasa a ella

### Requirement: Formulario de una mejora
Con «Mejora» elegida, el formulario SHALL mostrar el texto «Era correcta, pero se puede decir de forma más natural.»
(en móvil, justo bajo el selector; en escritorio, justo bajo la cabecera) y el segundo campo SHALL llamarse «Cómo
sonaría más natural». Los campos, los límites, las validaciones y los avisos SHALL ser los mismos que en un error.
Cambiar de tipo SHALL conservar todo lo escrito y elegido (frases, explicación, etiquetas y clase).

#### Scenario: Elegir mejora
- **WHEN** en «Nueva entrada» se elige «Mejora»
- **THEN** aparece «Era correcta, pero se puede decir de forma más natural.» y el segundo campo pasa a llamarse «Cómo
  sonaría más natural»

#### Scenario: Cambiar de tipo sin perder lo escrito
- **WHEN** se escribe «It is expected that the guys will come this afternoon» en «Lo que dije», se elige «Mejora» y
  luego «Error»
- **THEN** «Lo que dije» conserva el texto, desaparece el texto de ayuda y el segundo campo vuelve a «Cómo se dice»

#### Scenario: Mejora sin forma mejorada
- **WHEN** con «Mejora» elegida se guarda sin rellenar el segundo campo
- **THEN** no se envía nada y se marca ese campo como obligatorio, igual que en un error

### Requirement: Registrar el tipo elegido
Al guardar, la SPA SHALL enviar el tipo elegido en `POST /api/entries` (`type` `ERROR` o `IMPROVEMENT`). Tras guardar,
el formulario SHALL volver a «Error» para la siguiente entrada, aunque la anterior fuera una mejora; la clase elegida
se conserva como hasta ahora. Un borrador sin guardar SHALL conservar su tipo al volver a abrir el formulario, y un
borrador guardado antes de este cambio SHALL abrirse como «Error». Repetir el guardado tras un fallo con otro tipo
SHALL contar como otro contenido (clave de idempotencia nueva).

#### Scenario: Registrar una mejora
- **WHEN** con «Mejora» elegida se escribe «It is expected that the guys will come this afternoon» y «The guys are
  expected to come this afternoon» y se guarda
- **THEN** se envía `POST /api/entries` con esas frases y `type` `IMPROVEMENT`

#### Scenario: Vuelve a error tras guardar
- **WHEN** se guarda una mejora y la hoja queda lista para la siguiente
- **THEN** el selector marca «Error», no hay texto de ayuda y el segundo campo se llama «Cómo se dice»

#### Scenario: Error por defecto al enviar
- **WHEN** se guarda sin tocar el selector
- **THEN** se envía `type` `ERROR`

### Requirement: Diálogo «Nueva entrada» de escritorio
Desde 900 px, «Nueva entrada» SHALL abrirse en un diálogo de hasta 560 px de ancho, centrado en horizontal y a 72 px
del borde superior, con, en este orden: la cabecera (título «Nueva entrada» a la izquierda y el selector a la derecha,
sin botón «Cerrar») y, con «Mejora», el texto de ayuda bajo ella; «Lo que dije» y el segundo campo uno junto al otro
(uno debajo del otro si no caben); el campo «Clase»; y al pie, «Añadir explicación y etiquetas» a la izquierda (despliega
la explicación y las etiquetas) y «Cancelar» y «Guardar» con la tecla «Enter» a la derecha. «Cancelar» y `Esc` SHALL
cerrarlo como hasta ahora la ✕.

#### Scenario: Diálogo de escritorio
- **WHEN** en escritorio se abre «Nueva entrada» sin clase en curso
- **THEN** se ven el título y el selector en la cabecera, las dos frases en una fila, «Clase» con «Sin clase», «Añadir
  explicación y etiquetas», «Cancelar» y «Guardar» con «Enter»

#### Scenario: Cancelar
- **WHEN** en el diálogo se pulsa «Cancelar» o `Esc`
- **THEN** el diálogo se cierra sin guardar, como antes con «Cerrar»

#### Scenario: Explicación y etiquetas
- **WHEN** se pulsa «Añadir explicación y etiquetas»
- **THEN** aparecen la explicación y las etiquetas bajo las frases

### Requirement: Cambiar el tipo al editar
«Editar entrada» SHALL llevar el mismo selector con el tipo actual de la entrada marcado: en móvil arriba del
formulario, encima del campo «Clase»; en escritorio a la derecha de la cabecera, sin botón «Cerrar» (cierran «Cancelar» y
`Esc`). Con «Mejora», SHALL mostrar el texto de ayuda y «Cómo sonaría más natural» como al registrar. Al guardar, la SPA
SHALL enviar `type` en `PATCH /api/entries/{id}` solo si el tipo ha cambiado; si no ha cambiado nada, SHALL cerrar sin
enviar, como hasta ahora.

#### Scenario: De error a mejora
- **WHEN** en «Editar entrada» de un error se elige «Mejora» y se pulsa «Guardar cambios»
- **THEN** se envía `PATCH` solo con `type` `IMPROVEMENT` y, tras guardar, la entrada se ve como mejora

#### Scenario: Editar una mejora
- **WHEN** se abre «Editar entrada» de una mejora
- **THEN** el selector marca «Mejora», se ve el texto de ayuda y el segundo campo se llama «Cómo sonaría más natural»

#### Scenario: Editar en escritorio
- **WHEN** en escritorio se abre «Editar entrada»
- **THEN** el selector está a la derecha del título y no hay botón «Cerrar»

### Requirement: Error y mejora se distinguen al verlas
Toda entrada que se pinta (tarjeta, fila de tabla y las vistas que reutilicen el mismo tratamiento) SHALL mostrar su
tipo: un error, con el distintivo naranja «Error» y la frase original tachada en rojo; una mejora, con el distintivo
azul «Mejora» y la frase original en gris sin tachar. En los dos, la parte corregida SHALL ir resaltada con el marcador
amarillo. Al cambiar el tipo de una entrada, su distintivo y su frase SHALL actualizarse sin recargar.

#### Scenario: Mejora en la lista de la clase
- **WHEN** la clase tiene la mejora «It is expected that the guys will come this afternoon»
- **THEN** su tarjeta (móvil) o fila (escritorio) muestra «Mejora» en azul y la frase original en gris, sin tachar

#### Scenario: Error en la lista de la clase
- **WHEN** la clase tiene un error
- **THEN** muestra «Error» en naranja y la frase original tachada en rojo
