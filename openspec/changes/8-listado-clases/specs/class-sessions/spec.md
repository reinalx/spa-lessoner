## ADDED Requirements

### Requirement: Listado de clases en la pestaña «Clases»
La SPA SHALL mostrar en `/clases`, bajo la banda de la clase de la navegación, las clases finalizadas que devuelve el
servidor, de la más reciente a la más antigua, agrupadas por el mes de su hora de inicio en la zona horaria del
dispositivo. Cada grupo SHALL tener una cabecera «<Mes> <año> · <N> clases» («1 clase» en singular) con el total de
clases de ese mes que da el servidor, aunque aún no estén todas cargadas. La clase en curso MUST NOT aparecer en la
lista. Cada clase SHALL aparecer una sola vez.

#### Scenario: Clases agrupadas por mes
- **WHEN** el propietario tiene 4 clases finalizadas en octubre de 2026 y 2 en septiembre, y abre «Clases»
- **THEN** se ve «Octubre 2026 · 4 clases» con sus 4 clases de la más reciente a la más antigua, y después
  «Septiembre 2026 · 2 clases» con las suyas

#### Scenario: Mes que llega en dos páginas
- **WHEN** la primera página trae 3 de las 4 clases de octubre y el servidor indica que octubre tiene 4
- **THEN** la cabecera dice «Octubre 2026 · 4 clases» desde el principio

#### Scenario: Con una clase en curso
- **WHEN** hay una clase en curso y se abre «Clases»
- **THEN** la banda «Clase en curso» está arriba y la lista solo trae clases finalizadas

### Requirement: Carga por páginas
La lista SHALL cargar la página siguiente al llegar a su final, mientras queden páginas, y SHALL mostrar entonces
tarjetas de esqueleto debajo de lo ya cargado. Si la página siguiente no se puede cargar, SHALL conservar lo cargado y
mostrar debajo «No se han podido cargar más clases.» con «Reintentar».

#### Scenario: Llegar al final
- **WHEN** el propietario tiene 45 clases, ve las 20 primeras y se desplaza hasta el final de la lista
- **THEN** se cargan las 20 siguientes debajo, en su mes
- **AND** al terminar las 45 no se piden más

#### Scenario: Fallo al cargar más
- **WHEN** falla la carga de la segunda página
- **THEN** siguen visibles las 20 primeras clases y debajo se ve «No se han podido cargar más clases.» y «Reintentar»

### Requirement: Tarjeta de una clase en móvil
Por debajo de 900 px, cada clase SHALL ser una tarjeta que enlaza a su detalle, con un chevron, que se lee sin
desplazamiento horizontal a 390 px, con:
- el título, o el nombre por defecto («Clase del jue 8 oct») si no tiene;
- la fecha, la hora de inicio y la duración («jue 8 oct · 18:00 · 1 h 05 min»);
- los distintivos que correspondan, en este orden: «<N> errores» («1 error») si tiene algún error, «<N> mejoras» («1
  mejora») si tiene alguna mejora, «Sin errores» si no tiene ninguna entrada, y «<N> pendientes» («1 pendiente») si le
  quedan entradas pendientes.

La tarjeta MUST NOT mostrar etiquetas.

#### Scenario: Clase con errores y pendientes
- **WHEN** a 390 px se ve «Clase con Sarah», del jueves 8 de octubre de 18:00 a 19:05, con 5 errores y 2 pendientes
- **THEN** la tarjeta muestra «Clase con Sarah», «jue 8 oct · 18:00 · 1 h 05 min», «5 errores» y «2 pendientes»
- **AND** no muestra «mejoras» ni «Sin errores»

#### Scenario: Clase sin título
- **WHEN** una clase del jueves 8 de octubre no tiene título
- **THEN** la tarjeta muestra «Clase del jue 8 oct»

#### Scenario: Clase sin entradas
- **WHEN** una clase no tiene ninguna entrada
- **THEN** la tarjeta muestra solo el distintivo «Sin errores»

#### Scenario: Sin desplazamiento horizontal
- **WHEN** a 390 px una clase tiene un título largo y todos sus distintivos
- **THEN** el título y los distintivos pasan a otra línea y la página no se desplaza en horizontal

### Requirement: Tabla de clases en escritorio
Desde 900 px, la lista SHALL ser una tabla con las columnas Fecha, Clase, Duración, Errores, Mejoras y Pendientes, con
una fila por mes («Octubre 2026 · 4 clases») antes de sus clases. El nombre de la clase SHALL enlazar a su detalle.
Una clase sin entradas SHALL mostrar «Sin errores» en la columna Pendientes.

#### Scenario: Tabla con filas de mes
- **WHEN** a 1280 px el propietario tiene clases en octubre y septiembre de 2026
- **THEN** se ve la tabla con «Octubre 2026 · 4 clases», sus filas, «Septiembre 2026 · 2 clases» y las suyas
- **AND** la fila de «Clase con Sarah» muestra «jue 8 oct · 18:00», «Clase con Sarah», «1 h 05 min», «5», «0» y «2»

#### Scenario: Clase sin entradas en la tabla
- **WHEN** una clase no tiene entradas
- **THEN** su fila muestra «Sin errores» en la columna Pendientes

### Requirement: Abrir una clase pasada
Al pulsar una clase del listado, la SPA SHALL abrir `/clases/<id>`, la pantalla de una clase con su resumen y todas sus
entradas, sin el aviso «Clase finalizada a las…». Su «Volver» SHALL llevar de vuelta al listado. Desde su menú «Más
opciones», «Editar título y nota» SHALL abrir la hoja «Título y nota» (diálogo en escritorio), y al volver al listado
la clase SHALL mostrar el título nuevo.

#### Scenario: Ver las entradas de una clase
- **WHEN** se pulsa la tarjeta de «Clase con Sarah», que tiene 6 entradas
- **THEN** se abre `/clases/<id>` con su resumen y «Entradas · 6», sin el aviso «Clase finalizada a las…»

#### Scenario: Volver al listado
- **WHEN** desde ese detalle se pulsa «Volver»
- **THEN** se vuelve a `/clases` con la lista

#### Scenario: Editar el título desde el detalle
- **WHEN** en el detalle se elige «Editar título y nota», se cambia el título a «Clase con Tom» y se guarda, y después
  se vuelve al listado
- **THEN** la clase aparece en el listado como «Clase con Tom»

### Requirement: El listado sigue a las entradas y a las clases
El listado SHALL volver a pedirse, sin esqueleto, cuando se guarda o se completa una entrada, cuando se finaliza una
clase y cuando se edita el título o la nota de una clase, de modo que sus contadores y títulos estén al día.

#### Scenario: Completar una pendiente
- **WHEN** en el detalle de una clase con 2 pendientes se completa una y se vuelve al listado
- **THEN** su tarjeta muestra «1 pendiente»

#### Scenario: Finalizar una clase
- **WHEN** se finaliza la clase en curso y después se abre «Clases»
- **THEN** la clase finalizada aparece la primera de la lista

### Requirement: Estados del listado
Mientras no tiene datos, la pestaña SHALL mostrar un esqueleto de tarjetas y anunciar «Cargando tus clases…» a los
lectores de pantalla; durante un refresco MUST NOT volver al esqueleto. Sin clases finalizadas, SHALL mostrar «Aún no
tienes clases» bajo la banda «Empezar clase». Si la carga falla sin datos previos, SHALL mostrar «No se han podido
cargar tus clases.» con «Reintentar».

#### Scenario: Cargando
- **WHEN** se abre «Clases» y el servidor aún no ha respondido
- **THEN** se ve el esqueleto de tarjetas y los lectores de pantalla anuncian «Cargando tus clases…»

#### Scenario: Sin clases
- **WHEN** el propietario no tiene ninguna clase finalizada
- **THEN** se ve «Aún no tienes clases» y, encima, la banda «Empezar clase»

#### Scenario: Error y reintento
- **WHEN** falla la carga del listado
- **THEN** se ve «No se han podido cargar tus clases.» y «Reintentar», que vuelve a pedirlo
