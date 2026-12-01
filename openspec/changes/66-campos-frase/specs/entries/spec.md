## ADDED Requirements

### Requirement: Formulario con alto máximo
La hoja «Nueva entrada» del móvil y el diálogo de escritorio SHALL tener un alto máximo: la hoja, el de la pantalla
menos 48 px, y el diálogo, el de la ventana menos sus márgenes. Cuando el contenido no cabe, SHALL desplazarse por
dentro, con la cabecera arriba y el pie («Guardar» en la hoja; «Cancelar» y «Guardar» en el diálogo) siempre a la
vista.

#### Scenario: Frases largas con explicación y etiquetas en el móvil
- **WHEN** a 390 × 844 px se escriben dos frases de cuatro líneas y se despliegan la explicación y las etiquetas
- **THEN** el contenido de la hoja se desplaza y «Guardar» sigue visible al pie

## MODIFIED Requirements

### Requirement: Campos de la entrada
El formulario SHALL tener «Lo que dije» y «Cómo se dice», obligatorias, y «Explicación», opcional. «Lo que dije» y
«Cómo se dice» SHALL ser los primeros campos del formulario, uno debajo del otro y a todo el ancho, con la tipografía
de las frases. SHALL crecer en alto con el texto, de una a cuatro líneas; a partir de la cuarta, SHALL desplazarse por
dentro, de modo que una frase larga se lea entera mientras se escribe. La explicación SHALL empezar plegada tras la
acción «Añadir explicación», que la despliega y lleva el foco a ella. Los campos de las frases SHALL indicar que el
texto está en inglés y MUST NOT corregir ni completar automáticamente lo escrito.

#### Scenario: Formulario recién abierto
- **WHEN** se abre el formulario
- **THEN** se ven «Lo que dije», «Cómo se dice», «Añadir explicación» y «Guardar», y no el campo de la explicación

#### Scenario: Desplegar la explicación
- **WHEN** se pulsa «Añadir explicación»
- **THEN** aparece el campo «Explicación (opcional)» con el foco

#### Scenario: Sin corrección automática
- **WHEN** se abre el formulario
- **THEN** «Lo que dije» y «Cómo se dice» tienen `lang="en"`, `autocorrect="off"`, `spellcheck="false"` y
  `autocomplete="off"`

#### Scenario: Frase larga
- **WHEN** en «Lo que dije» se escribe «Yesterday I have went to the supermarket with my sister because we needed buy
  some things for the dinner» a 390 px
- **THEN** el campo crece hasta mostrar la frase entera, sin cortar el principio

#### Scenario: Más de cuatro líneas
- **WHEN** la frase ocupa seis líneas del ancho del campo
- **THEN** el campo se queda en cuatro líneas y se desplaza por dentro

### Requirement: Guardar desde el teclado
Intro (o la tecla de acción del teclado del móvil) en «Lo que dije» SHALL llevar el foco a «Cómo se dice», e Intro en
«Cómo se dice» SHALL guardar la entrada, sin cerrar el teclado ni desplazarse. El botón «Guardar» SHALL hacer lo mismo.
Las frases MUST NOT tener saltos de línea: Intro nunca los escribe en ellas, y al pegar un texto con saltos de línea,
cada salto (con los espacios de alrededor) SHALL convertirse en un solo espacio.

#### Scenario: Pasar a la forma correcta
- **WHEN** se escribe en «Lo que dije» y se pulsa Intro
- **THEN** el foco pasa a «Cómo se dice» y no se envía nada

#### Scenario: Guardar con Intro
- **WHEN** con las dos frases escritas se pulsa Intro en «Cómo se dice»
- **THEN** se envía `POST /api/entries`

#### Scenario: Pegar con saltos de línea
- **WHEN** se pega en «Lo que dije» «She explained me⏎the problem»
- **THEN** el campo contiene «She explained me the problem», en una sola línea lógica

### Requirement: Elegir si la entrada es un error o una mejora
Los formularios «Nueva entrada» SHALL llevar el selector segmentado «Tipo de entrada» con dos opciones, «Error» y
«Mejora», y «Error» SHALL estar marcado al abrirlos. Elegir una opción SHALL costar un toque y la opción marcada SHALL
verse en blanco con el texto de su color (naranja «Error», azul «Mejora») y la otra en gris, sin puntos de color. El
selector SHALL ir:
- en la hoja de móvil (menos de 900 px), bajo las frases y encima del campo «Clase», ocupando todo el ancho;
- en el diálogo de escritorio (desde 900 px), bajo las frases, en la misma fila que el campo «Clase» y a su izquierda.

El selector SHALL ser un grupo de opciones accesible: se recorre con Tab, se cambia con las flechas y anuncia cuál está
marcada.

#### Scenario: Error por defecto en móvil
- **WHEN** a 390 px se abre «Nueva entrada»
- **THEN** bajo «Cómo se dice» se ve el selector con «Error» marcado y «Mejora» sin marcar, encima del campo «Clase»
- **AND** el segundo campo se llama «Cómo se dice»

#### Scenario: Selector en la cabecera en escritorio
- **WHEN** en escritorio se abre «Nueva entrada»
- **THEN** la cabecera solo tiene el título y «Cerrar»; el selector, con «Error» marcado, está bajo las frases, en una
  fila con el campo «Clase» a su derecha

#### Scenario: Teclado
- **WHEN** con el foco en «Error» se pulsa la flecha derecha
- **THEN** queda marcada «Mejora» y el foco pasa a ella

### Requirement: Formulario de una mejora
Con «Mejora» elegida, el formulario SHALL mostrar el texto «Era correcta, pero se puede decir de forma más natural.»
justo bajo el selector (en escritorio, bajo la fila del selector y la clase) y el segundo campo SHALL llamarse «Cómo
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

### Requirement: Diálogo «Nueva entrada» de escritorio
Desde 900 px, «Nueva entrada» SHALL abrirse en un diálogo de hasta 600 px de ancho, centrado en horizontal y anclado a
56 px del borde superior, de modo que al crecer se alargue hacia abajo sin moverse. Contiene, en este orden:
- la cabecera, con el título «Nueva entrada» y el botón «Cerrar» (✕, con el tooltip «Cerrar (Esc)»);
- «Lo que dije» y el segundo campo, uno debajo del otro;
- la fila del selector de tipo y el campo «Clase» y, con «Mejora», el texto de ayuda;
- «Añadir explicación y etiquetas», que despliega la explicación y las etiquetas;
- al pie, fijo, «Cancelar» y «Guardar». La tecla Enter se indica en el tooltip de «Guardar» («Guardar (Enter)») y MUST
  NOT dibujarse en el botón.

«Cerrar», «Cancelar» y `Esc` SHALL cerrarlo sin guardar.

#### Scenario: Diálogo de escritorio
- **WHEN** en escritorio se abre «Nueva entrada» sin clase en curso
- **THEN** se ven el título y «Cerrar» en la cabecera, las dos frases una debajo de otra, la fila con el selector y
  «Clase» con «Sin clase», «Añadir explicación y etiquetas», «Cancelar» y «Guardar» sin ninguna tecla dibujada

#### Scenario: Cancelar
- **WHEN** en el diálogo se pulsa «Cancelar», «Cerrar» o `Esc`
- **THEN** el diálogo se cierra sin guardar

#### Scenario: Explicación y etiquetas
- **WHEN** se pulsa «Añadir explicación y etiquetas»
- **THEN** aparecen la explicación y las etiquetas bajo la fila del selector y la clase, y el diálogo se alarga hacia
  abajo sin cambiar su borde superior

### Requirement: Nueva entrada con una clase en curso
Mientras haya una clase en curso, el formulario «Nueva entrada» de la hoja (o del diálogo de escritorio) SHALL
mostrar, bajo las frases y el selector de tipo y desde cualquier pantalla, el campo «Clase» fijo: el nombre de la clase
en curso, el distintivo «En curso» y un candado con la etiqueta accesible «No se puede cambiar mientras la clase esté en
curso», sin opción de cambiarla, y debajo el texto «Mientras la clase esté en curso, lo que apuntes se guarda en
ella.». La SPA MUST NOT enviar la clase en la petición: la asigna el servidor. Si el servidor devuelve la entrada
asociada a una clase, el aviso de guardado SHALL ser «Guardada en la clase. Ya puedes apuntar la siguiente.»; si la
devuelve sin clase, el de siempre, «Guardada. Ya puedes apuntar la siguiente.». Sin clase en curso, el formulario no
muestra el campo «Clase».

#### Scenario: Hoja con clase en curso
- **WHEN** hay en curso «Clase con Sarah» y en «Registros» se pulsa «Añadir»
- **THEN** la hoja «Nueva entrada» muestra, bajo las frases y el selector, «Clase», «Clase con Sarah», «En curso» y el
  candado, sin «Cambiar»
- **AND** debajo dice «Mientras la clase esté en curso, lo que apuntes se guarda en ella.»

#### Scenario: Guardada en la clase
- **WHEN** con clase en curso se guarda una entrada y el servidor la devuelve con `classSessionId`
- **THEN** la petición no lleva la clase y el aviso es «Guardada en la clase. Ya puedes apuntar la siguiente.»

#### Scenario: La clase terminó en otro dispositivo
- **WHEN** la hoja mostraba la clase en curso y el servidor devuelve la entrada con `classSessionId` `null`
- **THEN** el aviso es «Guardada. Ya puedes apuntar la siguiente.»
- **AND** la app vuelve a pedir la clase en curso y la hoja deja de mostrar el campo «Clase»

#### Scenario: Sin clase en curso
- **WHEN** no hay ninguna clase en curso y se abre la hoja «Nueva entrada»
- **THEN** no se ve el campo «Clase»

### Requirement: Campo «Clase» al registrar sin clase en curso
Sin una clase en curso, el formulario «Nueva entrada» SHALL mostrar, bajo las frases y el selector de tipo, el campo
«Clase» con «Sin clase» y el botón «Cambiar». Al guardar con «Sin clase», la SPA SHALL enviar `POST /api/entries` sin
`classSession`. Al guardar con una clase elegida, SHALL enviar `classSession: { id }` con el `id` de esa clase. La
clase elegida SHALL mantenerse tras guardar mientras la hoja siga abierta, y SHALL volver a «Sin clase» al cerrarla.

#### Scenario: Por defecto, sin clase
- **WHEN** no hay clase en curso y se abre «Nueva entrada»
- **THEN** el campo «Clase» dice «Sin clase» y tiene el botón «Cambiar»
- **AND** al guardar, la petición no lleva `classSession`

#### Scenario: Entrada de una clase pasada
- **WHEN** se elige «Clase del jue 8 oct» en el selector y se guarda
- **THEN** la petición lleva `classSession.id` igual al `id` de esa clase
- **AND** tras guardar, las frases quedan vacías y el campo sigue en «Clase del jue 8 oct»

#### Scenario: Se cierra la hoja
- **WHEN** después de guardar en una clase pasada se cierra la hoja y se vuelve a abrir
- **THEN** el campo «Clase» dice «Sin clase»

### Requirement: Cambiar el tipo al editar
«Editar entrada» SHALL llevar el mismo selector con el tipo actual de la entrada marcado y en el mismo sitio que al
registrar: en móvil, bajo las frases y encima del campo «Clase»; en escritorio, bajo las frases, en la fila del campo
«Clase». El diálogo de escritorio SHALL tener «Cerrar» (✕) en la cabecera; «Cerrar», «Cancelar» y `Esc` lo cierran sin
guardar. Con «Mejora», SHALL mostrar el texto de ayuda y «Cómo sonaría más natural» como al registrar. Al guardar, la
SPA SHALL enviar `type` en `PATCH /api/entries/{id}` solo si el tipo ha cambiado; si no ha cambiado nada, SHALL cerrar
sin enviar, como hasta ahora.

#### Scenario: De error a mejora
- **WHEN** en «Editar entrada» de un error se elige «Mejora» y se pulsa «Guardar cambios»
- **THEN** se envía `PATCH` solo con `type` `IMPROVEMENT` y, tras guardar, la entrada se ve como mejora

#### Scenario: Editar una mejora
- **WHEN** se abre «Editar entrada» de una mejora
- **THEN** el selector marca «Mejora», se ve el texto de ayuda y el segundo campo se llama «Cómo sonaría más natural»

#### Scenario: Editar en escritorio
- **WHEN** en escritorio se abre «Editar entrada»
- **THEN** el selector está bajo las frases, en la fila del campo «Clase», y la cabecera tiene el título y «Cerrar»

### Requirement: Formulario fijo de entrada
La SPA SHALL ofrecer, para pantallas de escritorio que lo necesiten, un formulario de entrada fijo en la página con el
mismo comportamiento que la hoja «Nueva entrada» (campos, etiquetas, teclado, validación, envío, reintento sin duplicar
y borrador), con «Lo que dije» y «Cómo se dice» uno debajo del otro, «Añadir explicación y etiquetas», que despliega la
explicación y el selector de etiquetas, «Guardar» (con la tecla Enter indicada en su tooltip, «Guardar (Enter)», y no
dibujada en el botón) y una pista que pone la pantalla que lo usa. Su borrador sin guardar SHALL guardarse aparte del de
la hoja, para que lo escrito en uno no aparezca en el otro.

#### Scenario: Teclado
- **WHEN** en el formulario fijo se pulsa Enter en «Lo que dije» y después en «Cómo se dice»
- **THEN** el foco pasa a «Cómo se dice» y después se envía `POST /api/entries`

#### Scenario: Etiquetas en el formulario fijo
- **WHEN** se pulsa «Añadir explicación y etiquetas», se elige «Vocabulario» y se guarda
- **THEN** el cuerpo de `POST /api/entries` lleva `tagIds` con el `id` de Vocabulario

#### Scenario: Borrador separado
- **WHEN** falla el guardado en el formulario fijo y se abre la hoja «Nueva entrada»
- **THEN** la hoja no muestra lo escrito en el formulario fijo
- **AND** al recargar la pantalla, el formulario fijo lo recupera
