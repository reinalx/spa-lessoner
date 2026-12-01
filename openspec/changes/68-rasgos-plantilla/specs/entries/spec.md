## MODIFIED Requirements

### Requirement: Atajo de teclado para una entrada nueva
Con teclado físico, la tecla N, sin Ctrl, Cmd ni Alt, SHALL abrir el formulario «Nueva entrada» igual que el botón, sin
cambiar de pantalla y sin escribir la letra en ningún campo. El atajo MUST NOT actuar si el foco está en un campo
editable (texto, área de texto, desplegable o contenido editable), si hay un diálogo, una hoja o un menú abiertos, o si
la tecla se mantiene pulsada. En escritorio, el tooltip de «Nueva entrada» SHALL decir «Nueva entrada (N)» y la tecla
MUST NOT dibujarse en el botón; el atajo SHALL anunciarse a los lectores de pantalla sin cambiar el nombre accesible del
botón.

#### Scenario: Abrir con N
- **WHEN** en `/metricas`, sin el foco en ningún campo, se pulsa N
- **THEN** se abre «Nueva entrada» con el foco en «Lo que dije», que está vacío
- **AND** la ruta sigue siendo `/metricas`

#### Scenario: Escribiendo en un campo
- **WHEN** el foco está en un campo de texto de la pantalla y se pulsa N
- **THEN** la n se escribe en ese campo y no se abre «Nueva entrada»

#### Scenario: Con un diálogo o un menú abiertos
- **WHEN** el menú «Más opciones» o una hoja están abiertos y se pulsa N
- **THEN** no se abre «Nueva entrada»

#### Scenario: Con modificadores
- **WHEN** se pulsa Ctrl+N, Cmd+N o Alt+N
- **THEN** no se abre «Nueva entrada»

#### Scenario: Se anuncia el atajo
- **WHEN** se muestra el acceso «Nueva entrada»
- **THEN** su nombre accesible es «Nueva entrada», anuncia el atajo N y en escritorio su tooltip dice «Nueva entrada
  (N)», sin ninguna tecla dibujada en el botón

### Requirement: Tarjeta de entrada
La SPA SHALL mostrar una entrada en móvil con la tarjeta del sistema base: arriba, el distintivo del tipo («Error» en
naranja o «Mejora» en azul), un punto ámbar con el nombre accesible «Pendiente» si le faltan datos y la hora (`HH:MM`,
hora local de `occurredAt`); después, lo que se dijo, tachado y en naranja si es un error o en gris si es una mejora; la
forma correcta, con el fragmento que cambia resaltado con el marcador amarillo; la explicación, si la tiene, y al pie
sus etiquetas, cada una como un chip neutro. Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como
«Error».

#### Scenario: Error con fragmento corregido
- **WHEN** se muestra la entrada «She explained me the problem.» → «She explained the problem to me.», sin explicación,
  apuntada a las 18:35
- **THEN** la tarjeta muestra «Error», el punto ámbar «Pendiente» y «18:35»
- **AND** «She explained me the problem.» se ve tachada y en «She explained the problem to me.» se resalta «the
  problem to me»

#### Scenario: Corrección de una palabra
- **WHEN** se muestra «The bridge was build in 1990.» → «The bridge was built in 1990.»
- **THEN** solo «built» va resaltada

#### Scenario: Con explicación y etiquetas
- **WHEN** la entrada tiene la explicación «Age goes with the verb to be» y la etiqueta Gramática
- **THEN** la tarjeta muestra la explicación bajo la forma correcta, el chip neutro «Gramática» al pie y no lleva el
  punto de pendiente

### Requirement: Registros en el móvil
Por debajo de 900 px de ancho, la SPA SHALL mostrar las entradas como tarjetas agrupadas por día (en la zona horaria del
dispositivo), cada grupo con una cabecera en caja normal: «Hoy», «Ayer» o el día con el formato «Vie 3 oct». Cada
tarjeta SHALL mostrar, en este orden:
- arriba a la izquierda, el distintivo «Error» (naranja) o «Mejora» (azul); arriba a la derecha, el punto ámbar
  «Pendiente» si la entrada está pendiente, la hora (`HH:MM`) y el botón «Opciones de la entrada» (⋮);
- lo que se dijo, tachado en naranja si es un error o en gris sin tachar si es una mejora;
- la forma correcta, con el fragmento que cambia resaltado en amarillo;
- la explicación en gris, cortada con «…» a partir de la segunda línea, solo si la tiene;
- las etiquetas como chips neutros, solo si tiene alguna.

Las tarjetas MUST NOT provocar desplazamiento horizontal a 390 px. En el encabezado SHALL verse el botón «Buscar» (lupa)
junto a «Más opciones». Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como «Error».

#### Scenario: Agrupación por días
- **WHEN** hay tres entradas de hoy, una de ayer y una del viernes 3 de octubre
- **THEN** se ven los grupos «Hoy» con tres tarjetas, «Ayer» con una y «Vie 3 oct» con una, en ese orden

#### Scenario: Entrada pendiente sin explicación ni etiquetas
- **WHEN** la entrada «Everybody were happy.» → «Everybody was happy.» de las 18:43 no tiene explicación ni etiquetas
- **THEN** su tarjeta muestra «Error», el punto ámbar «Pendiente» y «18:43», «Everybody were happy.» tachada, «was»
  resaltada, y ninguna línea de explicación ni de etiquetas

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa más de dos líneas del ancho de la tarjeta
- **THEN** se ven dos líneas terminadas en «…»

#### Scenario: Sin desplazamiento horizontal
- **WHEN** se muestran a 390 px de ancho entradas con frases y explicaciones largas y varias etiquetas
- **THEN** la página no se desplaza en horizontal y las etiquetas pasan a otra línea

### Requirement: Contador de pendientes en la navegación
La navegación principal SHALL mostrar cuántas entradas pendientes tiene el propietario, según
`GET /api/entries/pending/count`. En móvil (< 900 px) SHALL ser un distintivo con el número sobre el icono de la
pestaña «Registros», y el nombre accesible de la pestaña SHALL ser «Registros, N pendientes» («Registros, 1
pendiente»). En escritorio (≥ 900 px) SHALL ser el número en ámbar al final de la fila «Registros» del menú lateral,
sin pastilla, como enlace a «Pendientes» con el nombre accesible y el tooltip «N pendientes» («1 pendiente»). Con 0
pendientes MUST NOT mostrarse ni el distintivo ni el número, y el nombre accesible de la pestaña SHALL ser «Registros».
Mientras no se conoce el número, o si no se ha podido cargar, MUST NOT mostrarse ni el distintivo ni el número.

#### Scenario: Tres pendientes en móvil
- **WHEN** el recuento es 3 y la pantalla mide 390 px
- **THEN** la pestaña «Registros» muestra el distintivo «3» sobre su icono y se anuncia como «Registros, 3 pendientes»

#### Scenario: Tres pendientes en escritorio
- **WHEN** el recuento es 3 y la pantalla mide 1280 px
- **THEN** al final de «Registros» del menú lateral aparece «3» en ámbar, con el tooltip «3 pendientes», y al pulsarlo
  se abre «Pendientes»

#### Scenario: Una pendiente
- **WHEN** el recuento es 1
- **THEN** el número se anuncia como «1 pendiente» y la pestaña como «Registros, 1 pendiente»

#### Scenario: Al día
- **WHEN** el recuento es 0
- **THEN** no hay distintivo en la pestaña ni número en el menú lateral

#### Scenario: Recuento no disponible
- **WHEN** la petición del recuento falla o aún no ha respondido
- **THEN** no se muestran ni el distintivo ni el número, y la navegación funciona igual

### Requirement: Banda de pendientes en Registros
En móvil, la pantalla «Registros» SHALL mostrar encima del listado, cuando hay pendientes, una sola fila blanca con un
punto ámbar, «N entradas por completar» («1 entrada por completar»), «Completar» y un chevron, sin icono de lápiz ni
texto de descripción. Toda la fila SHALL ser un enlace a «Pendientes». Sin pendientes, mientras no se conoce el
recuento, si falla, y en escritorio, MUST NOT mostrarse.

#### Scenario: Banda con tres pendientes
- **WHEN** el recuento es 3 y se abre «Registros» a 390 px
- **THEN** encima de las entradas aparece una fila con «3 entradas por completar» y «Completar», y tocarla abre
  «Pendientes»

#### Scenario: Banda con una pendiente
- **WHEN** el recuento es 1
- **THEN** la fila dice «1 entrada por completar»

#### Scenario: Sin banda
- **WHEN** el recuento es 0, o la pantalla mide 1280 px
- **THEN** «Registros» no muestra la fila

### Requirement: Eliminar desde el menú de una entrada
El menú «Opciones de la entrada» (⋮) de cada tarjeta y de cada fila de «Registros» SHALL tener, bajo «Editar entrada»,
el elemento «Eliminar entrada» en rojo: en móvil con el icono de la papelera, y en escritorio sin icono y con el tooltip
«Eliminar entrada (Supr)», sin la tecla dibujada. Elegirlo SHALL cerrar el menú y eliminar la entrada sin pedir
confirmación.

#### Scenario: Eliminar desde el menú en móvil
- **WHEN** en móvil se pulsa ⋮ en la tarjeta de «She explained me the problem.» y se elige «Eliminar entrada»
- **THEN** el menú se cierra, la tarjeta desaparece y aparece el aviso «Entrada eliminada» con «Deshacer»

#### Scenario: Menú en escritorio
- **WHEN** en escritorio se abre el menú ⋮ de una fila
- **THEN** muestra «Editar entrada» y, debajo, «Eliminar entrada» en rojo, sin ninguna tecla dibujada y con el tooltip
  «Eliminar entrada (Supr)»

### Requirement: Lectura del detalle
En lectura, el detalle SHALL mostrar, de arriba abajo:
- en la cabecera, a la izquierda, el distintivo «Error» o «Mejora» y la fecha con el formato «Hoy · 18:20», «Ayer ·
  19:05» o «Vie 3 oct · 18:20» (zona del dispositivo); a la derecha, los botones «Entrada anterior», «Entrada
  siguiente» y «Cerrar» (en escritorio, con los títulos «Entrada anterior (←)», «Entrada siguiente (→)» y «Cerrar
  (Esc)»);
- el bloque «Lo que dije» con la frase original, tachada si es un error y en gris sin tachar si es una mejora;
- el bloque «Cómo se dice» (error) o «Cómo sonaría más natural» (mejora) con la forma correcta y el fragmento que
  cambia resaltado en amarillo;
- el bloque «Explicación» con la explicación completa, sin cortar;
- el bloque «Etiquetas» con los chips neutros de sus etiquetas;
- la tarjeta «Clase» con el nombre de la clase (su título o, sin título, «Clase del <día>», como en «Clases») y el
  enlace «Ir a la clase», en tinta, o con «Sin clase» y sin enlace si la entrada no tiene clase;
- un pie fijo con el botón oscuro «Editar entrada» (en escritorio, con el tooltip «Editar entrada (E)» y sin la tecla
  dibujada en el botón).

Los títulos de los bloques y de la tarjeta SHALL verse en caja normal y en gris, no en mayúsculas. El contenido SHALL
desplazarse dentro del detalle sin mover la cabecera ni el pie.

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
Si la entrada no tiene explicación, el bloque «Explicación» SHALL mostrar la acción «Añadir explicación» (con un +, en
tinta y sin fondo); si no tiene etiquetas, el bloque «Etiquetas» SHALL mostrar la acción «Añadir etiquetas». Cada
acción SHALL abrir «Editar entrada» con el foco en ese campo: la explicación o las etiquetas.

#### Scenario: Pendiente sin explicación ni etiquetas
- **WHEN** se abre una entrada sin explicación ni etiquetas
- **THEN** se ven «Añadir explicación» y «Añadir etiquetas» en sus bloques, sin ningún aviso de color
- **AND** al pulsar «Añadir explicación» el detalle pasa a «Editar entrada» con el foco en «Explicación (opcional)»

### Requirement: Editar en el sitio
«Editar entrada» (y en escritorio la tecla `E`, fuera de un campo de texto) SHALL convertir el detalle, en el mismo
sitio, en el formulario «Editar entrada»: cabecera con el título «Editar entrada» y el botón ✕ «Cancelar la edición»;
los campos «Lo que dije», «Cómo se dice» (error) o «Cómo sonaría más natural» (mejora), «Explicación (opcional)»
(área de texto, siempre visible, con el cursor al entrar) y «Etiquetas» como chips del catálogo que se marcan y
desmarcan; y el pie «Cancelar» y «Guardar cambios» (en escritorio, con los tooltips «Cancelar (Esc)» y «Guardar cambios
(Ctrl+Enter)», sin teclas dibujadas en los botones). La edición MUST NOT ofrecer cambiar la clase ni la fecha.

`Ctrl+Enter` SHALL guardar desde cualquier campo; `Enter` SHALL hacer salto de línea en la explicación y MUST NOT
guardar en ningún campo. Al guardar, SHALL enviarse solo lo que ha cambiado y, si va bien, el detalle SHALL volver a
lectura con la entrada guardada y el aviso verde «Cambios guardados», y la entrada SHALL verse actualizada en
«Registros», en su clase, en pendientes y en métricas sin recargar; si deja de estar pendiente, deja de contar como
tal. Guardar sin ningún cambio SHALL volver a lectura sin aviso.

#### Scenario: Completar la explicación
- **WHEN** en una entrada pendiente se pulsa «Editar entrada», se escribe la explicación, se marca «Gramática» y se
  pulsa «Guardar cambios»
- **THEN** el detalle vuelve a lectura con la explicación, el chip «Gramática» y el aviso «Cambios guardados», y la
  tarjeta de «Registros» deja de mostrar el punto de pendiente

#### Scenario: Guardar con el teclado
- **WHEN** en escritorio, editando la explicación, se pulsa `Ctrl+Enter`
- **THEN** se guardan los cambios

#### Scenario: Enter en la explicación
- **WHEN** editando la explicación se pulsa `Enter`
- **THEN** se añade un salto de línea y no se guarda

#### Scenario: Atajo E
- **WHEN** en escritorio, con el panel en lectura y el foco fuera de un campo de texto, se pulsa `E`
- **THEN** el panel pasa a «Editar entrada»
