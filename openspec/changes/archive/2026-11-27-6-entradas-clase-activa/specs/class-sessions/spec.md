## ADDED Requirements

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
