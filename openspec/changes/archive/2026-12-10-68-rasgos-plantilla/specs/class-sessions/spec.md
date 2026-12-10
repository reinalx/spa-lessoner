## MODIFIED Requirements

### Requirement: Empezar una clase desde las pantallas principales
Mientras no haya una clase en curso, la SPA SHALL ofrecer «Empezar clase»:
- en escritorio, como botón secundario bajo «Nueva entrada» en el menú lateral, en todas las pantallas principales;
- en móvil, como botón secundario arriba de la pestaña «Clases», encima de la lista, y no en las demás pantallas, y
  además desde el selector «¿De qué clase es?» de «Nueva entrada» (ver «Selector «¿De qué clase es?»»).

Ninguno de los dos lleva texto de descripción. Al pulsar el botón SHALL abrirse una hoja inferior en móvil y un
diálogo en escritorio, titulados «Empezar clase», con el texto «Si aún no sabes de qué va, empieza sin título: podrás
ponérselo después.», los campos «Título» y «Nota», los dos opcionales, y el botón «Empezar clase». Al abrirse, el foco
MUST NOT ir a un campo de texto, para que no se abra el teclado. El campo «Título» enseña de ejemplo el nombre por
defecto de una clase que empezara hoy. En escritorio, el diálogo tiene además «Cancelar».

#### Scenario: Abrir la hoja en el móvil
- **WHEN** no hay clase en curso y se toca «Empezar clase» arriba de la pestaña «Clases»
- **THEN** se abre la hoja «Empezar clase» con «Título» y «Nota» vacíos y marcados como opcionales
- **AND** el foco no está en ningún campo de texto
- **AND** el ejemplo del título es «Clase del <día> <d> <mes>» de hoy, p. ej. «Clase del mar 13 oct»

#### Scenario: Límites de los campos
- **WHEN** se escribe en la hoja
- **THEN** «Título» no admite más de 120 caracteres ni «Nota» más de 1000

#### Scenario: Cerrar sin empezar
- **WHEN** se cierra la hoja con «Cerrar», «Cancelar», Escape o tocando fuera
- **THEN** no se empieza ninguna clase y «Empezar clase» se sigue ofreciendo

#### Scenario: Registros en el móvil
- **WHEN** a 390 px, sin clase en curso, se abre «Registros»
- **THEN** no se ve «Empezar clase» encima de la lista

#### Scenario: Menú lateral
- **WHEN** a 1280 px no hay clase en curso
- **THEN** «Empezar clase» está bajo «Nueva entrada» en el menú lateral, sin descripción

### Requirement: Selector «¿De qué clase es?»
«Cambiar» en el campo «Clase» SHALL abrir el selector «¿De qué clase es?», de una sola elección, con este orden: en
móvil, la opción «Empezar una clase ahora»; «Sin clase»; las clases recientes del propietario, de la más reciente a la
más antigua, agrupadas bajo el nombre de su mes («Octubre 2026»), cada una con su título (o el nombre por defecto) y su
fecha y franja («mar 13 oct · 18:00–19:05»); y «Ver clases anteriores» mientras queden más. La opción elegida SHALL
verse marcada. Al elegir una, el selector SHALL cerrarse y volver al formulario con el foco en «Cambiar». En móvil SHALL
ocupar el contenido de la hoja, con «Volver» para cerrarlo sin cambiar; desde 900 px SHALL ser un desplegable bajo el
campo, que se cierra con Escape o al pulsar fuera sin cambiar la elección. Las clases que aún no han terminado MUST NOT
aparecer.

Con «Empezar una clase ahora» elegida, el campo «Clase» SHALL decir «Clase nueva» con «Empieza al guardar», y la clase
MUST NOT empezarse hasta guardar. Al guardar, la SPA SHALL empezar una clase sin título ni nota
(`POST /api/class-sessions`) y, cuando esté en curso, SHALL enviar la entrada sin `classSession`, para que el servidor la
asigne a esa clase. Si no se puede empezar la clase, MUST NOT enviarse la entrada: SHALL verse el aviso de error, con lo
escrito intacto. Si la clase empieza pero falla la entrada, el reintento SHALL usar esa misma clase, sin empezar otra.
Cerrar la hoja sin guardar MUST NOT empezar ninguna clase.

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

#### Scenario: Empezar una clase al guardar
- **WHEN** a 390 px, sin clase en curso, se elige «Empezar una clase ahora», se escriben las frases y se pulsa
  «Guardar»
- **THEN** se envía primero `POST /api/class-sessions` y, después, `POST /api/entries` sin `classSession`
- **AND** la entrada queda en la clase nueva, que pasa a estar en curso, y el campo «Clase» pasa a fijo con ella

#### Scenario: Cerrar sin guardar
- **WHEN** se elige «Empezar una clase ahora» y se cierra la hoja sin guardar
- **THEN** no se envía `POST /api/class-sessions` y no hay ninguna clase en curso

#### Scenario: Falla al empezar la clase
- **WHEN** con «Empezar una clase ahora» elegida se guarda y `POST /api/class-sessions` falla
- **THEN** no se envía la entrada, se ve el aviso de error y las frases siguen escritas

### Requirement: Tarjeta de una clase en móvil
Por debajo de 900 px, cada clase SHALL ser una tarjeta que enlaza a su detalle, con un chevron, que se lee sin
desplazamiento horizontal a 390 px, con:
- el título, o el nombre por defecto («Clase del jue 8 oct») si no tiene;
- la fecha, la hora de inicio y la duración («jue 8 oct · 18:00 · 1 h 05 min»);
- una línea de resumen en texto, sin distintivos, con lo que corresponda en este orden y separado por « · »: «<N>
  errores» («1 error») si tiene algún error, «<N> mejoras» («1 mejora») si tiene alguna mejora, «Sin errores» si no
  tiene ninguna entrada, y «<N> pendientes» («1 pendiente») si le quedan entradas pendientes.

La tarjeta MUST NOT mostrar etiquetas.

#### Scenario: Clase con errores y pendientes
- **WHEN** a 390 px se ve «Clase con Sarah», del jueves 8 de octubre de 18:00 a 19:05, con 5 errores y 2 pendientes
- **THEN** la tarjeta muestra «Clase con Sarah», «jue 8 oct · 18:00 · 1 h 05 min» y «5 errores · 2 pendientes»
- **AND** no muestra «mejoras» ni «Sin errores»

#### Scenario: Clase sin título
- **WHEN** una clase del jueves 8 de octubre no tiene título
- **THEN** la tarjeta muestra «Clase del jue 8 oct»

#### Scenario: Clase sin entradas
- **WHEN** una clase no tiene ninguna entrada
- **THEN** la línea de resumen dice solo «Sin errores»

#### Scenario: Sin desplazamiento horizontal
- **WHEN** a 390 px una clase tiene un título largo y todo el resumen
- **THEN** el título y el resumen pasan a otra línea y la página no se desplaza en horizontal
