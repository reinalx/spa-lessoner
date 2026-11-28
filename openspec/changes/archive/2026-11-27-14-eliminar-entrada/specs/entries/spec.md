## ADDED Requirements

### Requirement: Eliminar desde el menú de una entrada
El menú «Opciones de la entrada» (⋮) de cada tarjeta y de cada fila de «Registros» SHALL tener, bajo «Editar entrada»,
el elemento «Eliminar entrada» en rojo: en móvil con el icono de la papelera, y en escritorio sin icono y con la tecla
«Supr» a la derecha. Elegirlo SHALL cerrar el menú y eliminar la entrada sin pedir confirmación.

#### Scenario: Eliminar desde el menú en móvil
- **WHEN** en móvil se pulsa ⋮ en la tarjeta de «She explained me the problem.» y se elige «Eliminar entrada»
- **THEN** el menú se cierra, la tarjeta desaparece y aparece el aviso «Entrada eliminada» con «Deshacer»

#### Scenario: Menú en escritorio
- **WHEN** en escritorio se abre el menú ⋮ de una fila
- **THEN** muestra «Editar entrada» y, debajo, «Eliminar entrada» en rojo con «Supr» a la derecha

### Requirement: Eliminar con la tecla Supr en escritorio
En la tabla de «Registros» de escritorio, pulsar `Supr` con el foco dentro de una fila (su enlace, su botón ⋮ o su menú
abierto) SHALL eliminar la entrada de esa fila sin confirmación, igual que «Eliminar entrada». `Supr` MUST NOT eliminar
nada si el foco está en un campo de texto, si hay una hoja o un diálogo abiertos, o si el foco no está en una fila.

#### Scenario: Supr sobre una fila
- **WHEN** en escritorio el foco está en el enlace de la fila de «She explained the problem to me.» y se pulsa `Supr`
- **THEN** la fila desaparece y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Supr mientras se escribe
- **WHEN** el foco está en un campo de texto de la hoja «Editar entrada» y se pulsa `Supr`
- **THEN** no se elimina ninguna entrada

### Requirement: Eliminar desde la hoja «Editar entrada»
La hoja «Editar entrada» SHALL tener al pie, bajo los botones de guardar, el botón rojo «Eliminar entrada» con el icono
de la papelera, en móvil y en escritorio (donde la hoja es un diálogo), se abra desde «Registros», desde una clase en
curso o pasada, o en el modo «Completar». Pulsarlo SHALL cerrar la hoja y eliminar la entrada sin confirmación, descartando lo que se estuviera
editando. Mientras se guardan cambios, el botón MUST NOT poder pulsarse.

#### Scenario: Eliminar desde la hoja
- **WHEN** se abre «Editar entrada» de una entrada y se pulsa «Eliminar entrada»
- **THEN** la hoja se cierra, la entrada desaparece y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Diálogo de escritorio
- **WHEN** en escritorio se abre «Editar entrada» desde el menú ⋮ de una fila
- **THEN** el diálogo muestra «Eliminar entrada» al pie

#### Scenario: Modo «Completar» desde una clase pasada
- **WHEN** se abre la hoja de una entrada pendiente de una clase pasada para completarla
- **THEN** la hoja muestra «Eliminar entrada» al pie

### Requirement: Aviso «Entrada eliminada» con «Deshacer»
Cuando el servidor confirma la eliminación, la entrada SHALL desaparecer de donde se mostraba y SHALL aparecer el aviso
oscuro del sistema base con el texto «Entrada eliminada» y el botón amarillo «Deshacer» con su icono, durante 6
segundos. «Deshacer» SHALL recuperar la entrada, que vuelve a su sitio con todos sus datos (textos, explicación,
etiquetas, clase y fecha), y cerrar el aviso. Si se elimina otra entrada mientras el aviso está visible, el aviso SHALL
pasar a la nueva entrada (un solo aviso, con 6 segundos nuevos) y la anterior MUST NOT poder recuperarse. En móvil el
aviso SHALL verse encima del botón flotante «Añadir»; en escritorio, abajo a la derecha.

#### Scenario: Deshacer
- **WHEN** se elimina una entrada y se pulsa «Deshacer» antes de 6 segundos
- **THEN** el aviso se cierra y la entrada vuelve a su sitio, con su explicación, sus etiquetas y su clase

#### Scenario: El aviso desaparece
- **WHEN** se elimina una entrada y pasan 6 segundos sin pulsar «Deshacer»
- **THEN** el aviso desaparece y la entrada sigue eliminada

#### Scenario: Eliminar otra con el aviso visible
- **WHEN** se elimina la entrada A y, con su aviso visible, se elimina la entrada B
- **THEN** se ve un solo aviso «Entrada eliminada», y «Deshacer» recupera B

#### Scenario: Posición del aviso en móvil
- **WHEN** aparece el aviso a 390 px
- **THEN** se ve entero encima del botón «Añadir», sin taparlo

### Requirement: Fallo al eliminar
Si la eliminación falla, la entrada MUST NOT desaparecer y SHALL aparecer el aviso de error (fondo naranja claro, texto
naranja oscuro, anunciado como alerta) «No se ha podido eliminar. La entrada sigue ahí.» con el botón subrayado
«Reintentar», que vuelve a intentar eliminarla. Si la entrada ya no existe en el servidor, SHALL dejar de mostrarse y
aparecer el aviso «Esta entrada ya no existe.», como en la edición.

#### Scenario: Error y reintento
- **WHEN** se elige «Eliminar entrada» sin conexión
- **THEN** la entrada sigue en su sitio y aparece «No se ha podido eliminar. La entrada sigue ahí.» con «Reintentar»;
  con la conexión de vuelta, «Reintentar» la elimina y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Entrada que ya no existe
- **WHEN** se elimina una entrada que ya se había eliminado desde otro sitio
- **THEN** desaparece y aparece «Esta entrada ya no existe.»

### Requirement: Fallo al deshacer
Si recuperar la entrada falla, la entrada SHALL seguir eliminada y SHALL aparecer el aviso de error
«No se ha podido deshacer. La entrada sigue eliminada.» con «Reintentar», que vuelve a intentar recuperarla.

#### Scenario: Error al deshacer
- **WHEN** se pulsa «Deshacer» sin conexión
- **THEN** la entrada sigue sin verse y aparece el aviso de error con «Reintentar»; con la conexión de vuelta,
  «Reintentar» la recupera y vuelve a su sitio

### Requirement: Una entrada eliminada deja de verse y de contar en toda la app
Tras eliminar una entrada (y tras deshacerlo), la SPA SHALL refrescar todo lo que muestra entradas o datos que salen de
ellas: «Registros», las entradas y los contadores de su clase (en curso o pasada), el listado de clases, los pendientes
y su contador, y las métricas. Si la entrada estaba abierta en el detalle, el detalle SHALL cerrarse y quedar
«Registros».

#### Scenario: Contadores de la clase
- **WHEN** se elimina una entrada pendiente de la clase en curso desde la hoja «Editar entrada»
- **THEN** la entrada desaparece de la clase y sus contadores bajan en uno, también el de pendientes

#### Scenario: Detalle abierto en escritorio
- **WHEN** en escritorio el detalle de una entrada está abierto y se pulsa `Supr` en su fila
- **THEN** el detalle se cierra, la URL queda en `/` y aparece «Entrada eliminada» con «Deshacer»
