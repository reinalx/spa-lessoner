## ADDED Requirements

### Requirement: Lectura del detalle
En lectura, el detalle SHALL mostrar, de arriba abajo:
- en la cabecera, a la izquierda, el distintivo «Error» o «Mejora» y la fecha con el formato «Hoy · 18:20», «Ayer ·
  19:05» o «Vie 3 oct · 18:20» (zona del dispositivo); a la derecha, los botones «Entrada anterior», «Entrada
  siguiente» y «Cerrar» (en escritorio, con los títulos «Entrada anterior (←)», «Entrada siguiente (→)» y «Cerrar
  (Esc)»);
- el bloque «LO QUE DIJE» con la frase original, tachada si es un error y en gris sin tachar si es una mejora;
- el bloque «CÓMO SE DICE» (error) o «CÓMO SONARÍA MÁS NATURAL» (mejora) con la forma correcta y el fragmento que
  cambia resaltado en amarillo;
- el bloque «EXPLICACIÓN» con la explicación completa, sin cortar;
- el bloque «ETIQUETAS» con los chips de sus etiquetas;
- la tarjeta «CLASE» con el nombre de la clase (su título o, sin título, «Clase del <día>», como en «Clases») y el
  enlace «Ir a la clase», o con «Sin clase» y sin enlace si la entrada no tiene clase;
- un pie fijo con el botón oscuro «Editar entrada» (en escritorio, con la tecla `E` dibujada en el botón).

Los títulos de los bloques y de la tarjeta SHALL verse en negrita y en mayúsculas. El contenido SHALL desplazarse dentro
del detalle sin mover la cabecera ni el pie.

#### Scenario: Entrada completa
- **WHEN** se abre la entrada «I have 30 years» → «I am 30 years old», de hoy a las 18:20, con explicación y la
  etiqueta «Gramática», de la clase sin título del viernes 21 de noviembre
- **THEN** se ven «Error» y «Hoy · 18:20», «I have 30 years» tachada, «Cómo se dice» con el cambio resaltado, la
  explicación entera, el chip «Gramática» y la tarjeta «Clase» con «Clase del vie 21 nov» e «Ir a la clase»

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa diez líneas
- **THEN** se ve entera, sin «…», y el contenido se desplaza dentro del detalle

#### Scenario: Entrada sin clase
- **WHEN** la entrada no pertenece a ninguna clase
- **THEN** la tarjeta «Clase» muestra «Sin clase» y no hay enlace «Ir a la clase»

#### Scenario: Ir a la clase
- **WHEN** se pulsa «Ir a la clase» en una entrada de una clase pasada
- **THEN** se abre el detalle de esa clase (`/clases/<id>`); si es la clase en curso, la pantalla de la clase en curso

### Requirement: Entrada pendiente en el detalle
Si la entrada no tiene explicación, el bloque «EXPLICACIÓN» SHALL mostrar el aviso amarillo «Sin explicación
todavía»; si no tiene etiquetas, el bloque «ETIQUETAS» SHALL mostrar «Sin etiquetas todavía». Lo que falta se completa
con «Editar entrada».

#### Scenario: Pendiente sin explicación ni etiquetas
- **WHEN** se abre una entrada sin explicación ni etiquetas
- **THEN** se ven «Sin explicación todavía» y «Sin etiquetas todavía» en sus bloques

### Requirement: Navegar entre entradas
Los botones ‹ («Entrada anterior») y › («Entrada siguiente») de la cabecera, y en escritorio las teclas ← y →, SHALL
cambiar el detalle a la entrada anterior o siguiente según el orden de la lista visible de «Registros», con los
criterios de la lista que haya aplicados. En la primera entrada, ‹ y ← SHALL estar desactivados; en la última, › y →
también, salvo que queden entradas por cargar, en cuyo caso SHALL cargarse la tanda siguiente y pasar a su primera
entrada. Los botones y las teclas MUST NOT funcionar mientras se edita. Moverse entre entradas MUST NOT añadir pasos al
historial: volver atrás cierra el detalle.

#### Scenario: Siguiente entrada
- **WHEN** en el detalle de la segunda entrada de la lista se pulsa «Entrada siguiente»
- **THEN** el detalle muestra la tercera entrada y, en escritorio, la fila resaltada es la tercera

#### Scenario: Primera entrada
- **WHEN** se abre la primera entrada de la lista
- **THEN** «Entrada anterior» está desactivado y ← no hace nada

#### Scenario: Última entrada cargada con más por cargar
- **WHEN** hay 45 entradas, se han cargado 20 y se pulsa › en la vigésima
- **THEN** se carga la tanda siguiente y el detalle muestra la vigésima primera

#### Scenario: Atrás tras navegar
- **WHEN** se abre una entrada, se pasa a la siguiente dos veces y se vuelve atrás
- **THEN** el detalle se cierra y se ve «Registros»

### Requirement: Editar en el sitio
«Editar entrada» (y en escritorio la tecla `E`, fuera de un campo de texto) SHALL convertir el detalle, en el mismo
sitio, en el formulario «Editar entrada»: cabecera con el título «Editar entrada» y el botón ✕ «Cancelar la edición»;
los campos «Lo que dije», «Cómo se dice» (error) o «Cómo sonaría más natural» (mejora), «Explicación (opcional)»
(área de texto, siempre visible, con el cursor al entrar) y «Etiquetas» como chips del catálogo que se marcan y
desmarcan; y el pie «Cancelar» y «Guardar cambios» (en escritorio, con `Esc` y `Ctrl ↵` dibujados en los botones). La
edición MUST NOT ofrecer cambiar la clase ni la fecha.

`Ctrl+Enter` SHALL guardar desde cualquier campo; `Enter` SHALL hacer salto de línea en la explicación y MUST NOT
guardar en ningún campo. Al guardar, SHALL enviarse solo lo que ha cambiado y, si va bien, el detalle SHALL volver a
lectura con la entrada guardada y el aviso verde «Cambios guardados», y la entrada SHALL verse actualizada en
«Registros», en su clase, en pendientes y en métricas sin recargar; si deja de estar pendiente, deja de contar como
tal. Guardar sin ningún cambio SHALL volver a lectura sin aviso.

#### Scenario: Completar la explicación
- **WHEN** en una entrada pendiente se pulsa «Editar entrada», se escribe la explicación, se marca «Gramática» y se
  pulsa «Guardar cambios»
- **THEN** el detalle vuelve a lectura con la explicación, el chip «Gramática» y el aviso «Cambios guardados», y la
  tarjeta de «Registros» deja de mostrar «Pendiente»

#### Scenario: Guardar con el teclado
- **WHEN** en escritorio, editando la explicación, se pulsa `Ctrl+Enter`
- **THEN** se guardan los cambios

#### Scenario: Enter en la explicación
- **WHEN** editando la explicación se pulsa `Enter`
- **THEN** se añade un salto de línea y no se guarda

#### Scenario: Atajo E
- **WHEN** en escritorio, con el panel en lectura y el foco fuera de un campo de texto, se pulsa `E`
- **THEN** el panel pasa a «Editar entrada»

### Requirement: Campos obligatorios al editar en el detalle
Si al guardar «Lo que dije» o la forma correcta están vacíos o solo con espacios, la SPA MUST NOT enviar nada; SHALL
marcar el campo en rojo con «Escribe lo que dijiste» o «Escribe la forma correcta» debajo y llevar el foco al primero
que falla. El mensaje SHALL desaparecer al escribir en el campo.

#### Scenario: Forma correcta vacía
- **WHEN** se borra la forma correcta y se pulsa «Guardar cambios»
- **THEN** no se hace ninguna petición y el campo se marca en rojo con «Escribe la forma correcta»

### Requirement: Cambios sin guardar
Con cambios sin guardar (algún campo o etiqueta distinto de lo guardado), «Cancelar», ✕ «Cancelar la edición»,
`Esc`, deslizar la hoja, volver atrás, pasar a otra entrada o hacer clic en otra fila de la tabla SHALL abrir el
diálogo «¿Descartar los cambios?» con el texto «Lo que has cambiado en esta entrada no se ha guardado.» y los botones
«Seguir editando» y «Descartar» (rojo). «Seguir editando» (o `Esc`) SHALL cerrar el diálogo y dejar la edición como
estaba; «Descartar» SHALL deshacer los cambios y completar lo que se había pedido (volver a lectura, cerrar o cambiar
de entrada). Sin cambios, esas acciones SHALL hacerse sin preguntar. En móvil el diálogo cubre la pantalla con su velo;
en escritorio, solo el panel.

#### Scenario: Cancelar con cambios
- **WHEN** se cambia la explicación y se pulsa «Cancelar»
- **THEN** aparece «¿Descartar los cambios?»; con «Descartar» el detalle vuelve a lectura con la explicación de antes

#### Scenario: Seguir editando
- **WHEN** en el diálogo se pulsa «Seguir editando»
- **THEN** el diálogo se cierra y los campos conservan lo escrito

#### Scenario: Otra fila con cambios
- **WHEN** en escritorio, editando con cambios, se hace clic en otra fila
- **THEN** aparece el diálogo y la entrada no cambia hasta pulsar «Descartar»

#### Scenario: Cancelar sin cambios
- **WHEN** se pulsa «Editar entrada» y después «Cancelar» sin tocar nada
- **THEN** el detalle vuelve a lectura sin diálogo

### Requirement: Fallo al guardar desde el detalle
Si guardar falla por la red o por el servidor, el detalle SHALL seguir en edición con todo lo escrito y mostrar el
aviso «No se han podido guardar los cambios.» con el botón «Reintentar», que vuelve a guardar. Si al guardar la entrada
ya no existe, el detalle SHALL cerrarse con el aviso «Esta entrada ya no existe.» de la edición de #12.

#### Scenario: Sin conexión
- **WHEN** se pulsa «Guardar cambios» sin conexión
- **THEN** aparece «No se han podido guardar los cambios.» con «Reintentar» y los campos siguen con lo escrito

#### Scenario: Reintentar
- **WHEN** vuelve la conexión y se pulsa «Reintentar»
- **THEN** se guardan los cambios y aparece «Cambios guardados»

### Requirement: Carga del detalle
Al abrir una entrada que ya está en el listado, el detalle SHALL mostrarse al momento con sus datos y completar la
tarjeta «Clase» en cuanto llega. Al abrir `/entradas/<id>` sin la entrada cargada (enlace directo o recarga), SHALL
mostrar la hoja o el panel con bloques esqueleto mientras llega. Si no se puede cargar, SHALL mostrar «No se ha podido
cargar la entrada» con «Reintentar». Si la entrada no existe o se elimina desde otro sitio mientras está abierta, el
detalle SHALL cerrarse y quedar «Registros».

#### Scenario: Fallo al cargar
- **WHEN** el servidor no responde al abrir el detalle de una entrada que no estaba cargada
- **THEN** se ve «No se ha podido cargar la entrada» con «Reintentar», y «Reintentar» la vuelve a pedir

#### Scenario: Entrada que ya no existe
- **WHEN** se abre `/entradas/<id>` de una entrada que no existe
- **THEN** el detalle se cierra y la URL queda en `/`

### Requirement: Cambiar el tipo desde el detalle
En la edición, encima de los campos, SHALL haber el selector «Tipo de entrada» con «Error» y «Mejora», marcado con el
tipo de la entrada. Cambiarlo SHALL cambiar en el momento la etiqueta del campo («Cómo se dice» o «Cómo sonaría más
natural») y, al guardar, el distintivo y cómo se pinta «Lo que dije». Cambiar el tipo cuenta como cambio sin guardar.

#### Scenario: Pasar a mejora
- **WHEN** en la edición de un error se elige «Mejora» y se guarda
- **THEN** la etiqueta del campo pasa a «Cómo sonaría más natural» al elegirla y, tras guardar, se ve el distintivo
  «Mejora» y «Lo que dije» sin tachar

### Requirement: Eliminar desde el detalle
El pie de lectura SHALL tener el botón rojo «Eliminar entrada» bajo «Editar entrada» en móvil, y «Eliminar» a la
izquierda del pie en escritorio. Pulsarlo SHALL eliminar la entrada sin confirmación, cerrar el detalle y mostrar
«Entrada eliminada · Deshacer», como en #41.

#### Scenario: Eliminar
- **WHEN** se pulsa «Eliminar entrada» en el detalle
- **THEN** el detalle se cierra, la entrada desaparece de «Registros» y aparece «Entrada eliminada» con «Deshacer»

## MODIFIED Requirements

### Requirement: Abrir el detalle de una entrada
Al navegar a `/entradas/<id>` desde «Registros» (tocando una tarjeta o haciendo clic en una fila), la SPA SHALL mostrar
el detalle de esa entrada sin desmontar el listado:
- por debajo de 900 px, como una hoja inferior sobre «Registros», con velo oscuro, asa y su borde superior a 48 px del
  borde de la pantalla; la hoja SHALL cerrarse con ✕ («Cerrar») o deslizándola hacia abajo;
- desde 900 px, como un panel de 440 px pegado al borde derecho, sin velo, de forma que la tabla siga visible y se
  pueda usar; la fila de la entrada abierta SHALL resaltarse con fondo amarillo claro; un clic en otra fila SHALL
  cambiar el panel a esa entrada; `Esc` y ✕ («Cerrar (Esc)») SHALL cerrarlo.

El detalle se anuncia como diálogo «Detalle de la entrada» (modal en móvil, no modal en escritorio). Cerrarlo SHALL
dejar la URL en `/`, con las entradas cargadas y la posición del listado como estaban. Volver atrás SHALL cerrarlo.

Cada tarjeta y cada fila SHALL tener un enlace accesible «Ver el detalle: <forma correcta>»: en la tarjeta, su
cuerpo; en la fila, la celda «Cómo se dice». Tocar ⋮ o su menú MUST NOT abrir el detalle.

#### Scenario: Tocar una tarjeta
- **WHEN** se toca el cuerpo de la tarjeta de «Everybody was happy.»
- **THEN** la URL pasa a `/entradas/<id>` y el listado sigue visible con las mismas entradas

#### Scenario: Clic en cualquier parte de la fila
- **WHEN** se hace clic en la celda «Fecha» de una fila
- **THEN** la URL pasa a `/entradas/<id>` de esa entrada

#### Scenario: El menú no abre el detalle
- **WHEN** se pulsa ⋮ en una tarjeta o fila
- **THEN** se abre el menú y la URL sigue en `/`

#### Scenario: Tocar una tarjeta en el móvil
- **WHEN** a 390 px se toca la tarjeta de «The guys are expected to come.»
- **THEN** se abre la hoja con su detalle sobre «Registros», con el velo y el asa

#### Scenario: Cambiar de entrada desde la tabla
- **WHEN** en escritorio, con el panel abierto, se hace clic en otra fila
- **THEN** el panel muestra esa entrada y la fila resaltada pasa a ser la nueva

#### Scenario: Cerrar con Esc
- **WHEN** en escritorio, con el panel en lectura, se pulsa `Esc`
- **THEN** el panel se cierra, la URL vuelve a `/` y ninguna fila queda resaltada

#### Scenario: Deslizar la hoja
- **WHEN** en el móvil se arrastra la hoja hacia abajo desde el asa o la cabecera y se suelta pasado el umbral
- **THEN** la hoja se cierra; si se suelta antes, vuelve a su sitio
