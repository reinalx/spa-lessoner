## Purpose

Que se pueda usar Lessoner durante una clase de inglés: empezarla sin fricción, tenerla a la vista en todo momento
mientras dura y poder ponerle título y nota cuando se sepa de qué va.

## ADDED Requirements

### Requirement: Empezar una clase desde las pantallas principales
Mientras no haya una clase en curso, la SPA SHALL ofrecer «Empezar clase» en el layout de las pantallas principales:
una banda bajo la barra superior en móvil («Lo que apuntes quedará agrupado en ella») y una tarjeta al pie del menú
lateral en escritorio («Agrupa lo que apuntes en ella»). Al pulsarla SHALL abrir una hoja inferior en móvil y un
diálogo en escritorio, titulados «Empezar clase», con el texto «Si aún no sabes de qué va, empieza sin título: podrás
ponérselo después.», los campos «Título» y «Nota», los dos opcionales, y el botón «Empezar clase». Al abrirse, el foco
MUST NOT ir a un campo de texto, para que no se abra el teclado. El campo «Título» enseña de ejemplo el nombre por
defecto de una clase que empezara hoy. En escritorio, el diálogo tiene además «Cancelar».

#### Scenario: Abrir la hoja en el móvil
- **WHEN** no hay clase en curso y se toca «Empezar clase» en la banda
- **THEN** se abre la hoja «Empezar clase» con «Título» y «Nota» vacíos y marcados como opcionales
- **AND** el foco no está en ningún campo de texto
- **AND** el ejemplo del título es «Clase del <día> <d> <mes>» de hoy, p. ej. «Clase del mar 13 oct»

#### Scenario: Límites de los campos
- **WHEN** se escribe en la hoja
- **THEN** «Título» no admite más de 120 caracteres ni «Nota» más de 1000

#### Scenario: Cerrar sin empezar
- **WHEN** se cierra la hoja con «Cerrar», «Cancelar», Escape o tocando fuera
- **THEN** no se empieza ninguna clase y la banda sigue ofreciendo «Empezar clase»

### Requirement: Empezar la clase
Al pulsar «Empezar clase», la SPA SHALL pedir al servidor que empiece la clase con el título y la nota escritos, sin
los espacios de los extremos y como vacíos si quedan en blanco. Mientras espera, el botón SHALL mostrar «Empezando…»
y no admitir otra pulsación. Cuando el servidor la empieza, SHALL cerrar la hoja, dejar la pantalla donde estaba,
mostrar el indicador de clase en curso y el aviso «Clase empezada. Lo que apuntes irá a ella.» durante unos segundos.

#### Scenario: Empezar sin rellenar nada
- **WHEN** se pulsa «Empezar clase» con los dos campos vacíos
- **THEN** se envía la petición de empezar sin título ni nota
- **AND** al responder el servidor, la hoja se cierra, la pantalla no cambia, el indicador muestra «Clase en curso ·
  00:00» y aparece el aviso «Clase empezada. Lo que apuntes irá a ella.»

#### Scenario: Empezar con título y nota
- **WHEN** se escribe «Clase con Sarah» como título y «Passive voice» como nota y se pulsa «Empezar clase»
- **THEN** la petición lleva ese título y esa nota

#### Scenario: Mientras empieza
- **WHEN** la petición de empezar está en curso
- **THEN** el botón muestra «Empezando…» y está deshabilitado

### Requirement: Fallo al empezar
Si la clase no se puede empezar, la SPA SHALL mantener la hoja abierta con lo escrito, mostrar un aviso y cambiar el
botón a «Reintentar», que repite la misma petición. Sin conexión, el aviso SHALL ser «Sin conexión. La clase no ha
empezado, pero lo que has escrito sigue aquí.». Ante otro error, SHALL ser «No se ha podido empezar la clase. Lo que
has escrito sigue aquí; vuelve a intentarlo.».

#### Scenario: Sin conexión
- **WHEN** se pulsa «Empezar clase» con «Clase con Sarah» escrito y no hay conexión
- **THEN** la hoja sigue abierta con «Clase con Sarah» en el título
- **AND** se ve el aviso «Sin conexión. La clase no ha empezado, pero lo que has escrito sigue aquí.»
- **AND** el botón pasa a «Reintentar»

#### Scenario: Reintentar con conexión
- **WHEN** tras el fallo vuelve la conexión y se pulsa «Reintentar»
- **THEN** la clase empieza con lo escrito, como en un primer intento correcto

#### Scenario: Error del servidor
- **WHEN** el servidor responde con un error que no es «ya hay una clase en curso»
- **THEN** la hoja sigue abierta con lo escrito, con el aviso «No se ha podido empezar la clase. Lo que has escrito
  sigue aquí; vuelve a intentarlo.» y el botón «Reintentar»

### Requirement: Ya hay una clase en curso
Si el servidor rechaza empezar porque ya hay una clase en curso (`409` con `code` `CLASS_SESSION_ALREADY_ACTIVE`), la
SPA SHALL mostrar sobre la hoja el diálogo «Ya tienes una clase en curso» con el texto ««<nombre>» empezó <cuándo> a
las <HH:MM> y sigue abierta. Solo puede haber una clase en curso a la vez.», donde `<nombre>` es el nombre de la clase
en curso y `<cuándo>` es «hoy», «ayer» o «el <día> <d> <mes>». Ofrece dos acciones:
- «Volver a la clase», la principal: cierra el diálogo y la hoja, descarta lo escrito y muestra el indicador con la
  clase en curso. Escape equivale a esta acción.
- «Finalizarla y empezar otra»: pide al servidor que finalice la clase en curso y empiece otra con el título y la nota
  escritos, con los mismos estados y resultados que «Empezar clase».

#### Scenario: Clase empezada en otro dispositivo
- **WHEN** se pulsa «Empezar clase» y el servidor responde que ya hay una clase en curso, «Clase con Sarah», empezada
  hoy a las 18:00
- **THEN** se ve el diálogo «Ya tienes una clase en curso» con el texto ««Clase con Sarah» empezó hoy a las 18:00 y
  sigue abierta. Solo puede haber una clase en curso a la vez.»

#### Scenario: Clase en curso sin título
- **WHEN** la clase en curso del diálogo no tiene título y empezó el lunes 12 de octubre
- **THEN** el diálogo la nombra «Clase del lun 12 oct» y dice que empezó ayer o el lun 12 oct, según el día de hoy

#### Scenario: Volver a la clase
- **WHEN** se pulsa «Volver a la clase»
- **THEN** se cierran el diálogo y la hoja, no se envía ninguna petición más y el indicador muestra la clase en curso

#### Scenario: Finalizarla y empezar otra
- **WHEN** se había escrito «Clase con Tom» y se pulsa «Finalizarla y empezar otra»
- **THEN** se envía la petición de empezar con «Clase con Tom» y la indicación de finalizar la clase en curso
- **AND** al responder el servidor, se cierran el diálogo y la hoja, el indicador muestra la clase nueva en «00:00» y
  aparece el aviso «Clase empezada. Lo que apuntes irá a ella.»

#### Scenario: Finalizarla y empezar otra sin conexión
- **WHEN** se pulsa «Finalizarla y empezar otra» sin conexión
- **THEN** el diálogo se cierra y la hoja muestra lo escrito, el aviso de sin conexión y «Reintentar», que repite la
  petición de finalizar y empezar

### Requirement: Indicador de la clase en curso
Mientras haya una clase en curso, la SPA SHALL mostrarla en el layout de todas las pantallas principales, en el mismo
hueco y con la misma altura que «Empezar clase» (una banda en móvil y una tarjeta en el menú lateral en escritorio),
con «Clase en curso · <HH:MM>», el tiempo transcurrido desde el inicio en horas y minutos, que avanza solo, y «Ver
clase», que lleva a la pantalla de la clase en curso (`/clases/en-curso`). Mientras haya clase en curso, «Empezar
clase» MUST NOT verse. La clase en curso SHALL pedirse al servidor al abrir o recargar la app y al volver a ella.

#### Scenario: Recargar con una clase en curso
- **WHEN** hay una clase en curso empezada hace 1 h 12 min y se recarga la app
- **THEN** el indicador muestra «Clase en curso · 01:12» y «Ver clase»
- **AND** no se ve «Empezar clase»

#### Scenario: Ver clase
- **WHEN** se pulsa «Ver clase»
- **THEN** la app navega a `/clases/en-curso`

#### Scenario: El tiempo avanza
- **WHEN** el indicador muestra «Clase en curso · 00:00» y pasa un minuto
- **THEN** pasa a «Clase en curso · 00:01» sin recargar

#### Scenario: Mientras se consulta
- **WHEN** la app aún está pidiendo la clase en curso
- **THEN** el hueco del indicador muestra un marcador de carga de la misma altura, sin «Empezar clase» ni «Clase en
  curso»

#### Scenario: No se puede consultar
- **WHEN** la petición de la clase en curso falla
- **THEN** se ofrece «Empezar clase», y si al empezar resulta que ya había una, se ve el diálogo «Ya tienes una clase
  en curso»

### Requirement: Nombre por defecto de una clase sin título
La SPA SHALL nombrar una clase sin título «Clase del <día de la semana abreviado> <día del mes> <mes abreviado>», en
español y con la fecha local de su inicio (p. ej. «Clase del mar 13 oct»). Es un texto de la interfaz: MUST NOT
enviarse al servidor como título.

#### Scenario: Fecha del nombre
- **WHEN** una clase sin título empezó el martes 13 de octubre a las 18:00, hora local
- **THEN** la SPA la nombra «Clase del mar 13 oct»

#### Scenario: El nombre no se guarda
- **WHEN** se empieza una clase sin escribir título
- **THEN** la petición no lleva el nombre por defecto como título

### Requirement: Aviso «¿Sigues en clase?»
Cuando pasen 3 horas desde el inicio de la clase en curso, o desde la última vez que se respondió «Sigo en clase»,
la SPA SHALL cambiar el indicador a «¿Sigues en clase?», con el texto «Empezó <cuándo> a las <HH:MM>, hace <H> h <M>
min.» y el botón «Sigo en clase», que lo devuelve al indicador normal hasta que pasen otras 3 horas. La respuesta se
recuerda en el dispositivo para esa clase, también tras recargar. La SPA MUST NOT finalizar la clase por este aviso.

#### Scenario: Clase olvidada
- **WHEN** la clase en curso empezó hoy a las 15:10 y son las 18:30
- **THEN** el indicador muestra «¿Sigues en clase?» y «Empezó hoy a las 15:10, hace 3 h 20 min.»
- **AND** no se envía ninguna petición para finalizarla

#### Scenario: Sigo en clase
- **WHEN** se pulsa «Sigo en clase» a las 18:30
- **THEN** el indicador vuelve a «Clase en curso · 03:20»
- **AND** tras recargar la app sigue así hasta las 21:30, cuando vuelve a preguntar

#### Scenario: Antes de 3 horas
- **WHEN** la clase en curso lleva 2 h 59 min
- **THEN** el indicador muestra «Clase en curso · 02:59»

### Requirement: Cambiar el título y la nota de una clase
La SPA SHALL ofrecer, para que la abran otras pantallas, la hoja «Título y nota» de una clase: el texto «Si dejas el
título vacío, la clase se llamará «<nombre por defecto>».», los campos «Título» y «Nota» (opcionales, con lo que ya
tiene la clase y los mismos límites que al empezar) y el botón «Guardar». Al guardar SHALL enviar el título y la nota
a la vez, sin los espacios de los extremos y como vacíos si quedan en blanco, mostrar «Guardando…» mientras espera y,
cuando el servidor responde, cerrar la hoja, mostrar el aviso «Título y nota guardados» y reflejar los datos nuevos
donde se muestre esa clase. Si falla, SHALL mantener lo escrito, mostrar un aviso y el botón «Reintentar»; sin
conexión, el aviso es «Sin conexión. No se han guardado los cambios, pero lo que has escrito sigue aquí.».

#### Scenario: Poner título a la clase en curso
- **WHEN** se abre la hoja de la clase en curso, que no tiene título y empezó el martes 13 de octubre, se escribe «Clase
  con Sarah» y se pulsa «Guardar»
- **THEN** la hoja decía «Si dejas el título vacío, la clase se llamará «Clase del mar 13 oct».»
- **AND** se envía el título «Clase con Sarah» y la nota vacía
- **AND** la hoja se cierra y aparece «Título y nota guardados»

#### Scenario: Quitar el título
- **WHEN** se borra el título de una clase y se pulsa «Guardar»
- **THEN** se envía el título vacío y la clase pasa a mostrarse con su nombre por defecto

#### Scenario: Guardar sin conexión
- **WHEN** se pulsa «Guardar» sin conexión
- **THEN** la hoja sigue abierta con lo escrito, el aviso «Sin conexión. No se han guardado los cambios, pero lo que
  has escrito sigue aquí.» y el botón «Reintentar»
