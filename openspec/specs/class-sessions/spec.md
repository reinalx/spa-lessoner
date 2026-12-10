# class-sessions Specification

## Purpose
Que se pueda usar Lessoner durante una clase de inglés: empezarla sin fricción, tenerla a la vista en todo momento
mientras dura y poder ponerle título y nota cuando se sepa de qué va.

## Requirements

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

### Requirement: Pantalla de la clase en curso
La SPA SHALL mostrar en `/clases/en-curso` la clase en curso que devuelve el servidor, con sus entradas. Mientras se
está en esa pantalla, la navegación principal SHALL marcar «Clases» y el indicador «Clase en curso» MUST NOT verse,
ni en la banda del móvil ni en la tarjeta del menú lateral. La cabecera SHALL tener:
- «Volver» («←»), que lleva a la pantalla anterior de la app o, si se entró directamente, a «Clases»;
- como título, el de la clase o, si no tiene, su nombre por defecto («Clase del mar 13 oct»);
- «En curso · <HH:MM>», el tiempo transcurrido en horas y minutos, que avanza cada minuto sin recargar;
- «Empezó a las <HH:MM>» si empezó hoy, o «Empezó ayer a las <HH:MM>» / «Empezó el <día> <d> <mes> a las <HH:MM>»;
- la nota, si tiene, en una sola línea;
- el menú «Más opciones» (⋮) con «Editar título y nota» y, en móvil, «Cerrar sesión» (en escritorio está en el menú
  lateral).

#### Scenario: Abrir la clase en curso
- **WHEN** hay en curso la clase «Clase con Sarah», con nota «Passive voice», empezada hoy a las 18:00 y son las
  18:42, y se pulsa «Ver clase»
- **THEN** la app muestra `/clases/en-curso` con el título «Clase con Sarah», «En curso · 00:42», «Empezó a las 18:00» y
  «Passive voice»
- **AND** «Clases» está marcada en la navegación y no se ve el indicador «Clase en curso»

#### Scenario: Clase sin título
- **WHEN** la clase en curso no tiene título y empezó el martes 13 de octubre
- **THEN** el título de la pantalla es «Clase del mar 13 oct»

#### Scenario: El tiempo avanza
- **WHEN** la cabecera muestra «En curso · 00:42» y pasa un minuto
- **THEN** pasa a «En curso · 00:43»

#### Scenario: Volver
- **WHEN** se llegó a la clase desde «Registros» y se pulsa «Volver»
- **THEN** la app vuelve a «Registros»

#### Scenario: Entrar directamente
- **WHEN** se abre `/clases/en-curso` como primera pantalla y se pulsa «Volver»
- **THEN** la app va a «Clases»

#### Scenario: Editar título y nota
- **WHEN** se abre el menú «Más opciones» y se pulsa «Editar título y nota»
- **THEN** se abre la hoja «Título y nota» de la clase en curso
- **AND** al guardar un título nuevo, la cabecera lo muestra

#### Scenario: No hay clase en curso
- **WHEN** se abre `/clases/en-curso` y el servidor responde que no hay ninguna clase en curso (por ejemplo, porque se
  finalizó en otro dispositivo)
- **THEN** la app sustituye la ruta por «Clases» sin dejar `/clases/en-curso` en el historial

### Requirement: Contadores de errores y mejoras de la clase en curso
La pantalla de la clase en curso SHALL mostrar dos contadores con los valores que devuelve el servidor para esa clase:
errores, en tono naranja, y mejoras, en tono azul, con el número grande y la palabra en singular cuando vale 1
(«1 error», «2 errores», «1 mejora», «0 mejoras»). En móvil van bajo la cabecera; en escritorio, a la derecha del
título y más compactos. Mientras las entradas no tengan tipo, toda entrada SHALL contar como error y el contador de
mejoras SHALL mostrar «0 mejoras».

#### Scenario: Contadores con entradas
- **WHEN** la clase en curso tiene 4 entradas
- **THEN** se ven «4 errores» y «0 mejoras»

#### Scenario: Singular
- **WHEN** la clase en curso tiene 1 entrada
- **THEN** se ven «1 error» y «0 mejoras»

### Requirement: Entradas de la clase en curso
La pantalla SHALL listar todas las entradas de la clase, la más reciente arriba. En móvil SHALL usar la tarjeta de
entrada; desde 900 px, una tabla con las columnas «Hora», «Tipo», «Lo que dije», «Cómo se dice» y «Etiquetas». Las
entradas pendientes de completar SHALL llevar el distintivo «Pendiente».

#### Scenario: Lista en móvil
- **WHEN** a 390 px la clase tiene entradas apuntadas a las 18:06, 18:14 y 18:41
- **THEN** se ven tres tarjetas, la de las 18:41 la primera

#### Scenario: Tabla en escritorio
- **WHEN** a 1280 px la clase tiene entradas
- **THEN** se ve una tabla con «Hora», «Tipo», «Lo que dije», «Cómo se dice» y «Etiquetas», la más reciente arriba

#### Scenario: Entrada pendiente
- **WHEN** una entrada de la clase no tiene explicación
- **THEN** su tarjeta o su fila lleva «Pendiente»

### Requirement: Clase recién empezada
Si la clase en curso no tiene entradas, la pantalla SHALL mostrar los contadores a cero y el estado vacío «Aún no has
apuntado nada». En móvil SHALL decir «Cuando te corrijan algo, pulsa «Añadir». Lo que guardes aparecerá aquí, lo más
reciente arriba.», con una flecha decorativa hacia «Añadir»; en escritorio, «Cuando te corrijan algo, escríbelo arriba
y pulsa Enter. Lo que guardes aparecerá aquí, lo más reciente arriba.».

#### Scenario: Sin entradas en móvil
- **WHEN** a 390 px se abre una clase recién empezada
- **THEN** se ven «0 errores», «0 mejoras», «Aún no has apuntado nada» y la pista hacia «Añadir»

#### Scenario: Sin entradas en escritorio
- **WHEN** a 1280 px se abre una clase recién empezada
- **THEN** se ve el formulario fijo y, debajo, «Aún no has apuntado nada» con la pista hacia el formulario

### Requirement: Carga y error de la clase en curso
Mientras no tiene todavía la clase en curso o sus entradas, la pantalla SHALL mostrar un esqueleto del título, de los
contadores y de dos tarjetas, y anunciar «Cargando la clase…» a los lectores de pantalla; cuando ya las tiene y solo
las está refrescando, MUST NOT volver al esqueleto. Si alguna de las dos peticiones falla sin datos previos, SHALL
mostrar el título «Clase en curso» y el aviso «No se ha podido cargar la clase. La clase sigue
en curso y lo que apuntes se guardará en ella.» con «Reintentar», que repite las peticiones. El acceso para añadir
SHALL seguir disponible.

#### Scenario: Cargando
- **WHEN** las peticiones de la clase aún no han respondido
- **THEN** se ve el esqueleto y no se ven contadores, entradas ni estado vacío

#### Scenario: Error de carga
- **WHEN** la petición de las entradas de la clase falla
- **THEN** se ve «No se ha podido cargar la clase. La clase sigue en curso y lo que apuntes se guardará en ella.» y
  «Reintentar»
- **AND** «Añadir» sigue disponible

#### Scenario: Reintentar
- **WHEN** tras el error se pulsa «Reintentar» y el servidor responde
- **THEN** se ve la clase con sus entradas

### Requirement: Añadir entradas desde la clase en curso
La pantalla SHALL permitir añadir entradas sin salir de ella: en móvil, con el botón flotante «Añadir»; desde 900 px,
con un formulario fijo encima de la tabla, titulado «Nueva entrada», con la pista «Se guarda en esta clase», «Lo que
dije», «Cómo se dice», «Añadir explicación» y «Guardar» con la indicación de la tecla Enter. Cuando el servidor guarda
una entrada de esta clase, desde la pantalla o desde la hoja «Nueva entrada», la entrada SHALL aparecer al instante
arriba de la lista, sin recargar, resaltada (borde amarillo en la tarjeta, fila resaltada en la tabla) durante unos
segundos, y los contadores SHALL subir. Además, la SPA SHALL volver a pedir al servidor la clase en curso y sus
entradas, sin mostrar el esqueleto, para confirmar la lista y los contadores. Tras guardar desde el formulario fijo,
este SHALL quedar vacío, con el foco en «Lo que dije» y el aviso «Guardada. Ya puedes apuntar la siguiente.» en lugar
de la pista.

#### Scenario: Guardar desde el formulario fijo
- **WHEN** a 1280 px se escribe «Everybody were happy.» y «Everybody was happy.» y se pulsa Enter en «Cómo se dice»
- **THEN** la entrada aparece la primera de la tabla, con la fila resaltada, y el contador pasa de «4 errores» a
  «5 errores»
- **AND** el formulario queda vacío, con el foco en «Lo que dije» y «Guardada. Ya puedes apuntar la siguiente.»

#### Scenario: Guardar desde la hoja en móvil
- **WHEN** a 390 px se pulsa «Añadir», se guarda una entrada y el servidor la asigna a la clase en curso
- **THEN** detrás de la hoja la entrada aparece la primera de la lista con el borde amarillo y los contadores suben

#### Scenario: El servidor confirma la lista
- **WHEN** se guarda una entrada de la clase en curso
- **THEN** se vuelven a pedir `GET /api/class-sessions/active` y `GET /api/class-sessions/{id}/entries`
- **AND** mientras responden, la lista y los contadores siguen a la vista, sin esqueleto

#### Scenario: El resalte se desvanece
- **WHEN** han pasado unos segundos desde que apareció la entrada nueva
- **THEN** su tarjeta o su fila deja de estar resaltada

### Requirement: Hueco para finalizar la clase
La cabecera de la clase en curso SHALL reservar, junto al menú «Más opciones», el sitio del botón secundario
«Finalizar», que abrirá la confirmación de finalizar. Mientras no exista esa confirmación, el botón MUST NOT mostrarse.

#### Scenario: Antes de poder finalizar
- **WHEN** se abre la clase en curso
- **THEN** la cabecera no muestra «Finalizar»

### Requirement: Contadores en el indicador de la clase en curso
El indicador «Clase en curso» del layout SHALL mostrar, bajo «Clase en curso · <HH:MM>», los errores y mejoras de la
clase («4 errores · 1 mejora», en singular cuando toca). Mientras se consultan, SHALL reservar el hueco de esa línea
sin texto, y si la consulta falla, SHALL omitirla. Cuando se guarda una entrada en la clase en curso, desde cualquier
pantalla, los contadores SHALL subir sin recargar.

#### Scenario: Indicador con contadores
- **WHEN** hay una clase en curso con 4 entradas y se está en «Registros»
- **THEN** el indicador muestra «Clase en curso · 00:42» y «4 errores · 0 mejoras»

#### Scenario: Guardar desde otra pantalla
- **WHEN** en «Métricas» se guarda una entrada que el servidor asigna a la clase en curso
- **THEN** el indicador pasa a «5 errores · 0 mejoras» sin recargar

### Requirement: Finalizar la clase con confirmación
La SPA SHALL ofrecer «Finalizar», como botón secundario, en la cabecera de la clase en curso (junto al menú «Más
opciones») y en el aviso «¿Sigues en clase?» del indicador. Los dos SHALL abrir el diálogo «¿Finalizar la clase?» con
«Seguir en clase» y «Finalizar», y la clase MUST NOT finalizarse sin pulsar «Finalizar» en él. «Seguir en clase» y
Escape SHALL cerrar el diálogo sin enviar nada.

#### Scenario: Abrir la confirmación desde la clase en curso
- **WHEN** en `/clases/en-curso` se pulsa «Finalizar»
- **THEN** se abre el diálogo «¿Finalizar la clase?» con «Seguir en clase» y «Finalizar»
- **AND** no se ha enviado ninguna petición para finalizar

#### Scenario: Abrir la confirmación desde «¿Sigues en clase?»
- **WHEN** el indicador muestra «¿Sigues en clase?» y se pulsa su «Finalizar»
- **THEN** se abre el mismo diálogo

#### Scenario: Seguir en clase
- **WHEN** en el diálogo se pulsa «Seguir en clase» o Escape
- **THEN** el diálogo se cierra, la clase sigue en curso y no se envía nada

### Requirement: Texto de la confirmación
El diálogo SHALL decir cuántas entradas se han apuntado en la clase y cuántas están pendientes, según las entradas de
la clase que devuelve el servidor y su indicador `pending`, con singular y plural correctos:
- con pendientes: «Has apuntado <N> entradas; <P> están pendientes de completar. Podrás completarlas después.»;
- sin pendientes: «Has apuntado <N> entradas, todas completas.»;
- sin entradas: «No has apuntado nada. Contará como una clase sin errores.»;
- si las entradas aún no se conocen o no se pudieron cargar: «Podrás completar después lo que haya quedado pendiente.».

Si la clase se quedó abierta (cuando toca el aviso «¿Sigues en clase?»), el texto SHALL avisar de la duración que
tendrá: «Empezó <cuándo> a las <HH:MM> y has apuntado <N> entradas. Terminará ahora, a las <HH:MM>, así que durará <H>
h <M> min.», con la hora actual, que avanza mientras el diálogo está abierto.

#### Scenario: Con pendientes
- **WHEN** la clase en curso tiene 6 entradas y 2 pendientes y se abre el diálogo
- **THEN** dice «Has apuntado 6 entradas; 2 están pendientes de completar. Podrás completarlas después.»

#### Scenario: Una pendiente
- **WHEN** la clase tiene 6 entradas y 1 pendiente
- **THEN** dice «Has apuntado 6 entradas; 1 está pendiente de completar. Podrás completarla después.»

#### Scenario: Sin entradas
- **WHEN** la clase no tiene entradas
- **THEN** dice «No has apuntado nada. Contará como una clase sin errores.»

#### Scenario: Clase que se quedó abierta
- **WHEN** la clase empezó hoy a las 15:10, tiene 3 entradas, son las 18:30 y se abre el diálogo
- **THEN** dice «Empezó a las 15:10 y has apuntado 3 entradas. Terminará ahora, a las 18:30, así que durará 3 h 20
  min.»

### Requirement: Finalizar
Al pulsar «Finalizar» en el diálogo, la SPA SHALL pedir al servidor que finalice la clase, sin enviar ninguna hora: la
hora de fin es la del servidor. Mientras espera, el botón SHALL mostrar «Finalizando…» y no admitir otra pulsación, y
el diálogo MUST NOT cerrarse. Si el servidor la finaliza, SHALL abrir la pantalla de esa clase (`/clases/<id>`), SHALL
mostrar el aviso «Clase finalizada a las <HH:MM>» con la hora de fin que devuelve el servidor, y el indicador del
layout SHALL volver a ofrecer «Empezar clase». La pantalla de la clase en curso MUST NOT llevar a «Clases» por el
camino. Volver atrás desde el resumen MUST NOT abrir la clase en curso ya finalizada.

#### Scenario: Finalizar la clase
- **WHEN** se pulsa «Finalizar» en el diálogo y el servidor finaliza la clase a las 19:05
- **THEN** la app muestra el resumen de esa clase y el aviso «Clase finalizada a las 19:05»
- **AND** el indicador ofrece «Empezar clase»

#### Scenario: Mientras finaliza
- **WHEN** la petición de finalizar está en curso
- **THEN** el botón muestra «Finalizando…», está deshabilitado y «Seguir en clase» y Escape no cierran el diálogo

#### Scenario: Ya estaba finalizada
- **WHEN** el servidor responde que la clase ya estaba finalizada (por ejemplo, desde otro dispositivo)
- **THEN** la app muestra el resumen de esa clase, sin el aviso «Clase finalizada a las…», y el indicador ofrece
  «Empezar clase»

### Requirement: Fallo al finalizar
Si la clase no se puede finalizar, el diálogo SHALL seguir abierto con un aviso y el botón principal SHALL pasar a
«Reintentar», que repite la petición. Sin conexión, el aviso SHALL ser «Sin conexión. La clase sigue en curso; vuelve
a intentarlo.»; ante otro error, «No se ha podido finalizar la clase. La clase sigue en curso; vuelve a intentarlo.».

#### Scenario: Sin conexión
- **WHEN** se pulsa «Finalizar» sin conexión
- **THEN** el diálogo sigue abierto con «Sin conexión. La clase sigue en curso; vuelve a intentarlo.» y «Reintentar»
- **AND** la clase sigue en curso

#### Scenario: Reintentar
- **WHEN** tras el fallo vuelve la conexión y se pulsa «Reintentar»
- **THEN** la clase se finaliza como en un primer intento correcto

### Requirement: Pantalla de una clase
La SPA SHALL mostrar en `/clases/<id>` una clase finalizada con su resumen arriba y sus entradas debajo, con los datos
del servidor. La navegación SHALL marcar «Clases». La cabecera SHALL tener «Volver» (a la pantalla anterior de la app
o, si se entró directamente, a «Clases»), el título (o el nombre por defecto), la franja «<día> <d> <mes> ·
<HH:MM>–<HH:MM> · <duración>» y la nota, si tiene, y el menú «Más opciones» con «Editar título y nota», que abre la
hoja «Título y nota». La pantalla MUST NOT mostrar «Finalizar». Es la misma pantalla para la clase recién finalizada
y para cualquier clase pasada; el aviso «Clase finalizada a las…» solo aparece al finalizar. Si la clase está en curso,
SHALL sustituir la ruta por la de la clase en curso.

#### Scenario: Resumen de la clase recién finalizada
- **WHEN** se abre el resumen de «Clase con Sarah», nota «Passive voice», del martes 13 de octubre de 18:00 a 19:05
- **THEN** la cabecera muestra «Clase con Sarah», «mar 13 oct · 18:00–19:05 · 1 h 05 min» y «Passive voice»
- **AND** «Clases» está marcada en la navegación

#### Scenario: Duración en horas justas o en minutos
- **WHEN** la clase duró 60 minutos, o 45
- **THEN** la franja termina en «1 h», o en «45 min»

#### Scenario: Clase pasada
- **WHEN** se abre `/clases/<id>` de una clase que terminó otro día
- **THEN** se ve la misma pantalla, sin el aviso «Clase finalizada a las…»

#### Scenario: Editar título y nota
- **WHEN** se pulsa «Editar título y nota» en el menú y se guarda un título nuevo
- **THEN** la cabecera lo muestra

#### Scenario: Clase en curso
- **WHEN** se abre `/clases/<id>` de la clase en curso
- **THEN** la app sustituye la ruta por `/clases/en-curso`

### Requirement: Contadores y etiquetas más repetidas
La pantalla de una clase SHALL mostrar los contadores de errores y mejoras como en la clase en curso, con los valores
del resumen del servidor («5 errores», «1 mejora»). Si la clase tiene entradas con etiquetas, SHALL mostrar «Etiquetas
más repetidas» con las del resumen (hasta 3, en su orden): cada una con su chip neutro, una barra gris oscuro, igual
para todas, proporcional a la más repetida y su número. Sin etiquetas en la clase, esa sección MUST NOT mostrarse.

#### Scenario: Etiquetas más repetidas
- **WHEN** el resumen trae Gramática con 2, Preposiciones con 1 y Traducción literal con 1
- **THEN** se ven las tres en ese orden, con «2», «1» y «1», y la barra de Gramática llena y las otras a la mitad

#### Scenario: Sin etiquetas
- **WHEN** ninguna entrada de la clase tiene etiquetas
- **THEN** no se ve «Etiquetas más repetidas»

### Requirement: Entradas de la clase en el resumen
Debajo del resumen, la pantalla SHALL mostrar «Entradas · <N>» y todas las entradas de la clase, la más reciente
arriba, con la tarjeta de entrada en móvil y la tabla desde 900 px, con «Pendiente» en las pendientes, sus etiquetas
y el acceso a editarlas.

#### Scenario: Lista de entradas
- **WHEN** a 390 px la clase tiene 6 entradas
- **THEN** se ve «Entradas · 6» y seis tarjetas, la más reciente la primera

### Requirement: Pendientes de la clase
Si el resumen trae entradas pendientes, la pantalla SHALL mostrar una tarjeta destacada en el tono de «Pendiente» con
«<N> entradas pendientes» (o «1 entrada pendiente»), «Les falta la explicación o las etiquetas. Mejor ahora, que aún
te acuerdas.» (o «Le falta…» en singular) y el botón principal «Completarlas ahora», que abre «Completar pendientes».
Cuando, estando en la pantalla, el número de pendientes pasa a 0, SHALL sustituir la tarjeta por «Todo completado: no
queda ninguna pendiente.». Una clase que ya no tenía pendientes al abrirla no muestra ninguna de las dos.

#### Scenario: Con pendientes
- **WHEN** el resumen trae 2 pendientes
- **THEN** se ve «2 entradas pendientes», «Les falta la explicación o las etiquetas. Mejor ahora, que aún te
  acuerdas.» y «Completarlas ahora»

#### Scenario: Sin pendientes al abrir
- **WHEN** se abre una clase sin pendientes
- **THEN** no se ve la tarjeta de pendientes ni «Todo completado»

### Requirement: Completar pendientes
«Completar pendientes» SHALL abrirse a pantalla completa en móvil y en un diálogo desde 900 px, con las entradas
pendientes de la clase al abrirlo, de la más antigua a la más reciente, una tras otra. Para cada una SHALL mostrar
«<i> de <N>», una barra de progreso con las ya recorridas, la entrada en solo lectura (tipo, hora, lo que se dijo
tachado y la forma correcta con lo que cambia resaltado), «Explicación» y «Etiquetas» con los valores que ya tiene,
«Saltar» y «Guardar y siguiente», que en la última es «Guardar y terminar». Guardar SHALL enviar solo lo que cambia;
sin cambios, avanza sin enviar nada. «Saltar» avanza sin guardar. Tras la última, o al cerrar con «Cerrar», Escape o
tocando fuera, SHALL volver al resumen, que se actualiza con lo guardado sin esqueleto. Mientras guarda, no avanza ni
se cierra. Si falla el guardado, SHALL conservar lo escrito, avisar y cambiar el botón principal a «Reintentar»; si la
entrada ya no existe, SHALL avisar «Esta entrada ya no existe.» y pasar a la siguiente.

#### Scenario: Abrir el flujo
- **WHEN** la clase tiene pendientes las entradas de las 18:35 y las 18:43 y se pulsa «Completarlas ahora»
- **THEN** se abre «Completar pendientes» con «1 de 2» y la entrada de las 18:35 en solo lectura, con «Explicación» y
  «Etiquetas»

#### Scenario: Guardar y siguiente
- **WHEN** se escribe una explicación, se elige Gramática y se pulsa «Guardar y siguiente»
- **THEN** se guarda la entrada y se pasa a «2 de 2» con la entrada de las 18:43 y el botón «Guardar y terminar»

#### Scenario: Terminar con todo completado
- **WHEN** en la última se completan explicación y etiquetas y se pulsa «Guardar y terminar»
- **THEN** se vuelve al resumen, que muestra «Todo completado: no queda ninguna pendiente.» en lugar de la tarjeta de
  pendientes

#### Scenario: Saltar
- **WHEN** se pulsa «Saltar» en «1 de 2»
- **THEN** se pasa a «2 de 2» sin enviar nada y la primera sigue pendiente

#### Scenario: Cerrar a medias
- **WHEN** se guarda la primera y se cierra el flujo en «2 de 2»
- **THEN** se vuelve al resumen con «1 entrada pendiente»

#### Scenario: Sin conexión al guardar
- **WHEN** se pulsa «Guardar y siguiente» sin conexión
- **THEN** sigue en la misma entrada con lo escrito, un aviso de sin conexión y «Reintentar»

### Requirement: Clase sin entradas en el resumen
Si la clase no tiene entradas, la pantalla SHALL mostrar los contadores a 0 y, en lugar de las etiquetas y las
entradas, «Clase sin errores», con el marcador amarillo, y «No apuntaste nada en esta clase. Cuenta como una clase sin
errores en tus métricas.».

#### Scenario: Clase sin errores
- **WHEN** se finaliza una clase sin entradas
- **THEN** su resumen muestra «0 errores», «0 mejoras», «Clase sin errores» y «No apuntaste nada en esta clase. Cuenta
  como una clase sin errores en tus métricas.»

### Requirement: Carga y error de la pantalla de una clase
Mientras no tiene el resumen o las entradas, la pantalla SHALL mostrar un esqueleto de la cabecera, los contadores y
dos tarjetas, y anunciar «Cargando la clase…» a los lectores de pantalla; durante un refresco MUST NOT volver al
esqueleto. Si alguna petición falla sin datos previos, SHALL mostrar «No se ha podido cargar la clase.» con
«Reintentar». Si la clase no existe, SHALL mostrar «Esta clase no existe.» con un enlace a «Clases».

#### Scenario: Error de carga
- **WHEN** falla la petición del resumen
- **THEN** se ve «No se ha podido cargar la clase.» y «Reintentar», que vuelve a pedir el resumen y las entradas

#### Scenario: Clase inexistente
- **WHEN** se abre `/clases/<id>` y el servidor responde que no existe
- **THEN** se ve «Esta clase no existe.» y el enlace a «Clases»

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
Mientras no tiene datos, la pestaña SHALL mostrar un esqueleto con la forma de lo que va a cargar (tarjetas por debajo
de 900 px; desde 900 px, la tabla con sus cabeceras y filas esqueleto) y anunciar «Cargando tus clases…» a los lectores
de pantalla; durante un refresco MUST NOT volver al esqueleto. Sin clases finalizadas, SHALL mostrar «Aún no tienes
clases» bajo «Empezar clase». Si la carga falla sin datos previos, SHALL mostrar «No se han podido cargar tus clases.»
con «Reintentar».

#### Scenario: Cargando
- **WHEN** se abre «Clases» a 390 px y el servidor aún no ha respondido
- **THEN** se ve el esqueleto de tarjetas y los lectores de pantalla anuncian «Cargando tus clases…»

#### Scenario: Cargando en escritorio
- **WHEN** se abre «Clases» a 1280 px y el servidor aún no ha respondido
- **THEN** se ve la tabla con las cabeceras Fecha, Clase, Duración, Errores, Mejoras y Pendientes y filas esqueleto
- **AND** al llegar los datos las cabeceras no cambian de sitio

#### Scenario: Sin clases
- **WHEN** el propietario no tiene ninguna clase finalizada
- **THEN** se ve «Aún no tienes clases» y, encima, «Empezar clase»

#### Scenario: Error y reintento
- **WHEN** falla la carga del listado
- **THEN** se ve «No se han podido cargar tus clases.» y «Reintentar», que vuelve a pedirlo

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

### Requirement: Tipo en el formulario fijo de la clase en curso
En escritorio, el formulario fijo «Nueva entrada» de la clase en curso SHALL llevar el selector «Error | Mejora» junto
a su título, con «Error» marcado por defecto, y a la derecha de la cabecera SHALL seguir el aviso «Se guarda en esta
clase» o «Guardada. Ya puedes apuntar la siguiente.». Con «Mejora», SHALL mostrar «Era correcta, pero se puede decir de
forma más natural.» bajo la cabecera y el segundo campo SHALL llamarse «Cómo sonaría más natural». SHALL enviar el tipo
al guardar y, tras guardar, SHALL volver a «Error».

#### Scenario: Apuntar una mejora en clase
- **WHEN** en la clase en curso en escritorio se elige «Mejora», se escriben las dos frases y se pulsa Intro
- **THEN** se envía `type` `IMPROVEMENT`, la entrada aparece en la tabla como «Mejora» y el formulario vuelve a «Error»

#### Scenario: Error por defecto en clase
- **WHEN** se abre la clase en curso en escritorio
- **THEN** el formulario fijo muestra «Nueva entrada» y, a su lado, el selector con «Error» marcado

### Requirement: Contadores al cambiar el tipo
Los contadores «N errores · N mejoras» de una clase (pantalla de la clase en curso, indicador y resumen) SHALL reflejar
el tipo de sus entradas: al registrar una mejora sube «mejoras», y al cambiar el tipo de una entrada, un contador baja y
el otro sube sin esperar a que se vuelva a pedir la clase.

#### Scenario: Cambiar un error a mejora en la clase en curso
- **WHEN** la clase en curso tiene «4 errores · 1 mejora» y se cambia uno de los errores a «Mejora»
- **THEN** los contadores pasan a «3 errores · 2 mejoras»

### Requirement: Recargar las clases
En «Clases», la SPA SHALL permitir volver a pedir el listado de clases sin recargar la página.

- **Escritorio (desde 900 px).** SHALL haber un botón de icono redondo de 40 px, «Recargar», a la derecha del título de la cabecera.
- **Por debajo de 900 px.** Tirar hacia abajo desde arriba del todo, más de 64 px, y soltar SHALL recargar.

Mientras recarga, el listado SHALL quedarse como está, sin esqueletos, y el icono SHALL girar al menos 500 ms (salvo con movimiento reducido).

#### Scenario: Recargar «Clases» en escritorio
- **WHEN** en «Clases» de escritorio se pulsa «Recargar»
- **THEN** se vuelve a pedir el listado de clases, sin esqueletos mientras llega

#### Scenario: Tirar hacia abajo en «Clases»
- **WHEN** a 390 px, con «Clases» arriba del todo, se arrastra el dedo 160 px hacia abajo y se suelta
- **THEN** se vuelve a pedir el listado de clases

## Decisions

> Decision pointer: 8755a518 — "Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA" is recorded in `openspec/specs/entries/spec.md`; it also affects this domain.
