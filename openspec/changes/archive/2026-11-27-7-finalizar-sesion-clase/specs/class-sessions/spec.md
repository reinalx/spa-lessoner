## ADDED Requirements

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
más repetidas» con las del resumen (hasta 3, en su orden): cada una con su chip de color, una barra del color de la
etiqueta proporcional a la más repetida y su número. Sin etiquetas en la clase, esa sección MUST NOT mostrarse.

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
