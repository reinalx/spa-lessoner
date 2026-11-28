## ADDED Requirements

### Requirement: Contador de pendientes en la navegación
La navegación principal SHALL mostrar cuántas entradas pendientes tiene el propietario, según
`GET /api/entries/pending/count`. En móvil (< 900 px) SHALL ser un distintivo con el número sobre el icono de la
pestaña «Registros», y el nombre accesible de la pestaña SHALL ser «Registros, N pendientes» («Registros, 1
pendiente»). En escritorio (≥ 900 px) SHALL ser un chip al final de la fila «Registros» del menú lateral con «N
pendientes» o «1 pendiente», que lleva a «Pendientes». Con 0 pendientes el distintivo MUST NOT mostrarse, el nombre
accesible SHALL ser «Registros» y el chip SHALL decir «Al día». Mientras no se conoce el número, o si no se ha podido
cargar, MUST NOT mostrarse ni el distintivo ni el chip.

#### Scenario: Tres pendientes en móvil
- **WHEN** el recuento es 3 y la pantalla mide 390 px
- **THEN** la pestaña «Registros» muestra el distintivo «3» sobre su icono y se anuncia como «Registros, 3 pendientes»

#### Scenario: Tres pendientes en escritorio
- **WHEN** el recuento es 3 y la pantalla mide 1280 px
- **THEN** junto a «Registros» del menú lateral aparece el chip «3 pendientes», y al pulsarlo se abre «Pendientes»

#### Scenario: Una pendiente
- **WHEN** el recuento es 1
- **THEN** el chip dice «1 pendiente» y la pestaña se anuncia como «Registros, 1 pendiente»

#### Scenario: Al día
- **WHEN** el recuento es 0
- **THEN** no hay distintivo en la pestaña y el chip dice «Al día»

#### Scenario: Recuento no disponible
- **WHEN** la petición del recuento falla o aún no ha respondido
- **THEN** no se muestran ni el distintivo ni el chip, y la navegación funciona igual

### Requirement: Banda de pendientes en Registros
En móvil, la pantalla «Registros» SHALL mostrar encima del listado, cuando hay pendientes, una banda amarilla con un
icono de lápiz, el título «N entradas pendientes» («1 entrada pendiente»), el texto «Les falta la explicación o las
etiquetas» («Le falta la explicación o las etiquetas» con una) y «Completar». Toda la banda SHALL ser un enlace a
«Pendientes». Sin pendientes, mientras no se conoce el recuento, si falla, y en escritorio, MUST NOT mostrarse.

#### Scenario: Banda con tres pendientes
- **WHEN** el recuento es 3 y se abre «Registros» a 390 px
- **THEN** encima de las entradas aparece «3 entradas pendientes», «Les falta la explicación o las etiquetas» y
  «Completar», y tocarla abre «Pendientes»

#### Scenario: Banda con una pendiente
- **WHEN** el recuento es 1
- **THEN** la banda dice «1 entrada pendiente» y «Le falta la explicación o las etiquetas»

#### Scenario: Sin banda
- **WHEN** el recuento es 0, o la pantalla mide 1280 px
- **THEN** «Registros» no muestra la banda

### Requirement: Pantalla «Pendientes»
La pantalla «Pendientes» (`/pendientes`) SHALL listar todas las entradas pendientes del propietario, de cualquier
clase o de ninguna, de la más antigua a la más reciente, con el título «Pendientes» y el subtítulo «N entradas por
completar, las más antiguas primero» («1 entrada por completar, …»). No SHALL tener pestaña propia: en escritorio
«Registros» SHALL aparecer como sección activa. En móvil SHALL tener un botón «Volver» (icono «←») a «Registros», el
botón «Completarlas todas» a todo el ancho y una tarjeta por entrada con su tipo, su fecha y hora («jue 8 oct ·
20:02»), lo que dijo (tachado en rojo si es error, en gris si es mejora), la forma correcta, el distintivo de lo que le
falta y el botón «Completar»; sin barra de navegación inferior ni botón «Añadir». En escritorio SHALL tener el enlace
«Registros» con «←», «Completarlas todas» a la derecha del título y una tabla con las columnas Fecha, Tipo, Lo que
dije, Cómo se dice, Le falta y una última solo para lectores («Acciones») con «Completar».

#### Scenario: Más antiguas primero
- **WHEN** hay pendientes del jueves 8 de octubre a las 20:02 y del martes 13 de octubre a las 18:35 y a las 18:43
- **THEN** se listan en ese orden y el subtítulo dice «3 entradas por completar, las más antiguas primero»

#### Scenario: Muchas pendientes
- **WHEN** hay 60 pendientes (más de una página del servidor)
- **THEN** la pantalla muestra las 60, de la más antigua a la más reciente, y el subtítulo dice «60 entradas por
  completar, las más antiguas primero»

#### Scenario: Tarjeta en móvil
- **WHEN** se abre «Pendientes» a 390 px con una entrada de error sin etiquetas
- **THEN** su tarjeta muestra «Error», «mar 13 oct · 18:43», «Everybody were happy.» tachada, «Everybody was happy.»,
  «Faltan las etiquetas» y «Completar», y no hay barra inferior ni botón «Añadir»

#### Scenario: Tabla en escritorio
- **WHEN** se abre «Pendientes» a 1280 px
- **THEN** se ve la tabla con Fecha, Tipo, Lo que dije, Cómo se dice y Le falta, «Completar» en cada fila, y
  «Registros» activa en el menú lateral

#### Scenario: Volver
- **WHEN** se pulsa «Volver» en móvil o «Registros» en escritorio
- **THEN** se abre «Registros»

### Requirement: Lo que le falta a cada entrada
Cada entrada de «Pendientes» SHALL indicar lo que le falta con un distintivo amarillo. En móvil: «Falta la
explicación», «Faltan las etiquetas» o «Faltan explicación y etiquetas». En la columna «Le falta» de escritorio:
«Explicación», «Etiquetas» o «Explicación y etiquetas». Una explicación en blanco MUST contar como que falta.

#### Scenario: Sin explicación
- **WHEN** una pendiente tiene etiquetas y no tiene explicación
- **THEN** muestra «Falta la explicación» en móvil y «Explicación» en escritorio

#### Scenario: Sin etiquetas
- **WHEN** una pendiente tiene explicación y no tiene etiquetas
- **THEN** muestra «Faltan las etiquetas» en móvil y «Etiquetas» en escritorio

#### Scenario: Sin ninguna de las dos
- **WHEN** a una pendiente le faltan la explicación y las etiquetas
- **THEN** muestra «Faltan explicación y etiquetas» en móvil y «Explicación y etiquetas» en escritorio

### Requirement: Completar desde «Pendientes»
«Completarlas todas» SHALL abrir el flujo «Completar pendientes» de #20 con todas las pendientes listadas, en el mismo
orden: «1 de N», barra de progreso, la entrada actual, «Explicación», «Etiquetas», «Saltar» y «Guardar y siguiente»
(«Guardar y terminar» en la última). En móvil SHALL ocupar toda la pantalla y en escritorio SHALL ser un diálogo sobre
la tabla. Cada entrada del flujo SHALL indicar su tipo y de qué clase es: «<título de la clase> · <fecha> · <hora>», o
«Clase del <fecha> · <hora>» si la clase no tiene título, o «<fecha> · <hora>» si no tiene clase o aún no se conoce.
«Completar» en una entrada SHALL abrir el mismo formulario solo para ella («1 de 1»). «Saltar» SHALL dejarla
pendiente y pasar a la siguiente; cerrar SHALL volver a «Pendientes»; al terminar SHALL volver a «Pendientes», que
muestra «Todo al día» si no queda ninguna.

#### Scenario: Completarlas todas
- **WHEN** hay 3 pendientes y se pulsa «Completarlas todas»
- **THEN** se abre «Completar pendientes» en «1 de 3» con la más antigua y «Guardar y siguiente»

#### Scenario: Entrada de una clase con título
- **WHEN** la entrada actual es de «Clase con Sarah», del martes 13 de octubre a las 18:35
- **THEN** el flujo muestra «Clase con Sarah · mar 13 oct · 18:35»

#### Scenario: Entrada de una clase sin título
- **WHEN** la entrada actual es de una clase sin título del jueves 8 de octubre, a las 20:02
- **THEN** el flujo muestra «Clase del jue 8 oct · 20:02»

#### Scenario: Completar una sola
- **WHEN** se pulsa «Completar» en una entrada
- **THEN** se abre «Completar pendientes» en «1 de 1» con esa entrada y «Guardar y terminar»

#### Scenario: Saltar
- **WHEN** se pulsa «Saltar» en «1 de 3»
- **THEN** pasa a «2 de 3» y la primera sigue en «Pendientes» y en el contador

#### Scenario: Terminar sin pendientes
- **WHEN** se guardan completas las 3 y se pulsa «Guardar y terminar» en la última
- **THEN** el flujo se cierra y «Pendientes» muestra «Todo al día»

#### Scenario: Cerrar
- **WHEN** se cierra el flujo en «2 de 3»
- **THEN** se vuelve a «Pendientes» con las que siguen pendientes

#### Scenario: Error al guardar
- **WHEN** falla el guardado de la entrada actual
- **THEN** el flujo sigue en ella con lo escrito, avisa del error y deja reintentar; la entrada sigue pendiente

### Requirement: Al completar una entrada
Cuando una entrada se guarda con explicación y al menos una etiqueta desde «Pendientes», SHALL desaparecer de la
lista, el contador y la banda SHALL bajar en uno y SHALL salir el aviso «Entrada completada» (verde, con una marca).
Si al guardar sigue pendiente, MUST seguir en la lista sin aviso, y el flujo SHALL señalar lo que falta como en #20.

#### Scenario: Completada
- **WHEN** con 3 pendientes se guarda la primera con explicación y etiquetas
- **THEN** sale «Entrada completada», la lista tiene 2, el subtítulo dice «2 entradas por completar, las más antiguas
  primero» y el contador dice 2

#### Scenario: Sigue pendiente
- **WHEN** se guarda una entrada con explicación y sin etiquetas
- **THEN** no sale el aviso, sigue en la lista y el flujo pide «Elige al menos una etiqueta para completar la entrada.»

### Requirement: Estados de «Pendientes»
Mientras carga, «Pendientes» SHALL mostrar el título, un estado oculto «Cargando tus pendientes…» y tres tarjetas (móvil)
o filas (escritorio) esqueleto con la forma de las dibujadas, sin subtítulo ni «Completarlas todas». Sin pendientes
SHALL mostrar una tarjeta con el círculo amarillo con una marca, «Todo al día» («al día» resaltado en amarillo) y
«Todas tus entradas tienen explicación y etiquetas.», con el botón «Volver a Registros» solo en móvil, sin subtítulo
ni «Completarlas todas». Si no se pueden cargar SHALL mostrar «No se han podido cargar tus pendientes.» con
«Reintentar», que vuelve a pedirlas.

#### Scenario: Todo al día en móvil
- **WHEN** no hay pendientes y se abre «Pendientes» a 390 px
- **THEN** se ve «Todo al día», «Todas tus entradas tienen explicación y etiquetas.» y «Volver a Registros», que abre
  «Registros»

#### Scenario: Todo al día en escritorio
- **WHEN** no hay pendientes y se abre «Pendientes» a 1280 px
- **THEN** se ve la misma tarjeta sin «Volver a Registros» y el chip del menú lateral dice «Al día»

#### Scenario: Error y reintento
- **WHEN** falla la carga de las pendientes
- **THEN** se ve «No se han podido cargar tus pendientes.» y, al pulsar «Reintentar», se vuelven a pedir y se muestran

### Requirement: Pendientes al día con el resto de la app
El contador, la banda y la pantalla «Pendientes» SHALL reflejar cualquier alta, edición o borrado de entradas hecho en
la app, venga de donde venga («Editar entrada», el resumen de una clase, el detalle de #61, «Añadir»), sin recargar
la página.

#### Scenario: Completada desde otra pantalla
- **WHEN** con 3 pendientes se completa una desde «Editar entrada» en Registros
- **THEN** el contador y la banda pasan a 2 y, al abrir «Pendientes», ya no está

#### Scenario: Nueva entrada sin explicación
- **WHEN** se añade una entrada sin explicación
- **THEN** el contador y la banda suben en uno
