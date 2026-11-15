## ADDED Requirements

### Requirement: Selector «¿De qué clase es?»
«Cambiar» en el campo «Clase» SHALL abrir el selector «¿De qué clase es?», de una sola elección, con este orden:
«Sin clase»; las clases recientes del propietario, de la más reciente a la más antigua, agrupadas bajo el nombre de su
mes («Octubre 2026»), cada una con su título (o el nombre por defecto) y su fecha y franja («mar 13 oct ·
18:00–19:05»); y «Ver clases anteriores» mientras queden más. La opción elegida SHALL verse marcada. Al elegir una, el
selector SHALL cerrarse y volver al formulario con el foco en «Cambiar». En móvil SHALL ocupar el contenido de la hoja,
con «Volver» para cerrarlo sin cambiar; desde 900 px SHALL ser un desplegable bajo el campo, que se cierra con Escape o
al pulsar fuera sin cambiar la elección. Las clases que aún no han terminado MUST NOT aparecer.

#### Scenario: Clases agrupadas por mes
- **WHEN** se abre el selector y el propietario tiene clases en octubre y septiembre de 2026
- **THEN** se ve «Sin clase», «Octubre 2026» con sus clases y «Septiembre 2026» con las suyas, de la más reciente a la
  más antigua

#### Scenario: Ver clases anteriores
- **WHEN** quedan clases más antiguas y se pulsa «Ver clases anteriores»
- **THEN** se cargan las siguientes debajo, en su mes, y el enlace desaparece cuando no quedan más

#### Scenario: Elegir una clase
- **WHEN** se elige «Clase del jue 8 oct»
- **THEN** el selector se cierra y el campo «Clase» dice «Clase del jue 8 oct» con «jue 8 oct · 19:30–20:28»

#### Scenario: Desplegable en escritorio
- **WHEN** a 1280 px se pulsa «Cambiar» y después Escape
- **THEN** el desplegable se cierra, el campo no cambia y el foco vuelve a «Cambiar»

### Requirement: Carga, vacío y error del selector
Mientras se cargan las clases, el selector SHALL mostrar «Sin clase» y filas de esqueleto. Si el propietario no tiene
clases terminadas, SHALL mostrar «Sin clase» y «Aún no tienes clases anteriores.». Si la carga falla, SHALL mostrar
«Sin clase», «No se han podido cargar las clases.» y «Reintentar». «Sin clase» SHALL poder elegirse en todos los
estados.

#### Scenario: Sin clases
- **WHEN** el propietario no tiene clases y se abre el selector
- **THEN** se ve «Sin clase» y «Aún no tienes clases anteriores.»

#### Scenario: Error y reintento
- **WHEN** la carga de las clases falla y se pulsa «Reintentar» con éxito
- **THEN** primero se ve «No se han podido cargar las clases.» y después las clases

### Requirement: Entradas apuntadas después en una clase
En la lista de entradas de una clase finalizada, la SPA SHALL marcar con «Apuntada después» las entradas cuya
`occurredAt` es posterior al `endedAt` de la clase, y MUST NOT marcar las demás. En la clase en curso ninguna entrada
SHALL marcarse. El orden de la lista es el del servidor (por fecha), así que una entrada apuntada después sale arriba.

#### Scenario: Entrada movida a una clase anterior
- **WHEN** la «Clase del jue 8 oct» terminó a las 20:28 y tiene una entrada del mar 13 oct a las 18:14 y otra de las
  20:21 del jue 8 oct
- **THEN** la primera muestra «Apuntada después» y «mar 13 oct · 18:14», y la segunda solo «20:21»

### Requirement: Aviso «Movida a…» con «Deshacer»
Al guardar en «Editar entrada» un cambio a otra clase, la SPA SHALL abrir la pantalla de la clase de destino
(`/clases/:id`) y mostrar el aviso «Movida a «<título de la clase>»» con «Deshacer». Al quitar la clase, SHALL quedarse
en la pantalla actual con «Quitada de «<título de la clase anterior>»» y «Deshacer». «Deshacer» SHALL enviar
`PATCH /api/entries/{id}` con `classSession.id` igual a la clase anterior (o `null`) y, si había navegado, volver a la
pantalla de antes. Si deshacer falla, SHALL avisar «No se ha podido deshacer el cambio.». Tras mover o deshacer, las
entradas, contadores y resúmenes de las dos clases SHALL refrescarse con el mecanismo de reinalx/spa-lessoner#11: la
entrada deja de aparecer en la clase anterior.

#### Scenario: Mover y ver la clase de destino
- **WHEN** desde «Clase con Sarah» se mueve una entrada a «Clase del jue 8 oct»
- **THEN** se abre «Clase del jue 8 oct» con la entrada y el aviso «Movida a «Clase del jue 8 oct»» con «Deshacer»
- **AND** al volver a «Clase con Sarah», la entrada ya no está

#### Scenario: Deshacer
- **WHEN** tras mover una entrada se pulsa «Deshacer»
- **THEN** se envía `PATCH /api/entries/{id}` con la clase anterior, se vuelve a la pantalla de antes y la entrada
  aparece otra vez en su clase

#### Scenario: Quitar la clase
- **WHEN** desde una clase se quita la clase de una entrada
- **THEN** la pantalla sigue en esa clase, la entrada desaparece de la lista y se ve «Quitada de «<título>»» con
  «Deshacer»
