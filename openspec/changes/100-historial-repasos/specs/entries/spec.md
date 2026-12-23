## RENAMED Requirements

- FROM: `### Requirement: Volver al resultado del repaso desde el detalle`
- TO: `### Requirement: Volver desde el detalle a donde se abrió`

## MODIFIED Requirements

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
- el bloque «Repaso» con su estado de repaso (capacidad `practice`);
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
  explicación entera, el chip «Gramática», el bloque «Repaso» y, debajo, la tarjeta «Clase» con «Clase del vie 21 nov» e
  «Ir a la clase», como en `H155-Detalle-movil` y `H155-Detalle-escritorio`

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa diez líneas
- **THEN** se ve entera, sin «…», y el contenido se desplaza dentro del detalle

#### Scenario: Entrada sin clase
- **WHEN** la entrada no pertenece a ninguna clase
- **THEN** la tarjeta «Clase» muestra «Sin clase» y no hay enlace «Ir a la clase»

#### Scenario: Ir a la clase
- **WHEN** se pulsa «Ir a la clase» en una entrada de una clase pasada
- **THEN** se abre el detalle de esa clase (`/clases/<id>`); si es la clase en curso, la pantalla de la clase en curso

### Requirement: Carga del detalle
Al abrir una entrada que ya está en el listado, el detalle SHALL mostrarse al momento con sus datos y completar el
bloque «Repaso» y la tarjeta «Clase», en gris hasta entonces, en cuanto llegan. Al abrir `/entradas/<id>` sin la entrada cargada (enlace directo o recarga), SHALL
mostrar la hoja o el panel con bloques esqueleto mientras llega. Si no se puede cargar, SHALL mostrar «No se ha podido
cargar la entrada» con «Reintentar». Si la entrada no existe o se elimina desde otro sitio mientras está abierta, el
detalle SHALL cerrarse y quedar «Registros».

#### Scenario: Entrada ya cargada
- **WHEN** se abre una entrada del listado y su detalle aún no ha llegado
- **THEN** se ven sus frases y sus etiquetas, y el bloque «Repaso» en gris, sin decir «Nueva»

#### Scenario: Fallo al cargar
- **WHEN** el servidor no responde al abrir el detalle de una entrada que no estaba cargada
- **THEN** se ve «No se ha podido cargar la entrada» con «Reintentar», y «Reintentar» la vuelve a pedir

#### Scenario: Entrada que ya no existe
- **WHEN** se abre `/entradas/<id>` de una entrada que no existe
- **THEN** el detalle se cierra y la URL queda en `/`

### Requirement: Volver desde el detalle a donde se abrió
Cuando el detalle de una entrada se abre desde el resultado de un repaso, desde «Tests» o desde una de sus listas de entradas,
cerrarlo (✕, `Esc`, deslizando la hoja o tocando el velo) o volver atrás SHALL volver ahí: al resultado, con los grupos que
estaban desplegados; a la lista, con las entradas que ya estaban cargadas. Pasar a la entrada anterior o
siguiente MUST NOT cambiar a dónde se vuelve. Abierto desde cualquier otro sitio, cerrarlo SHALL seguir dejando
«Registros». Eliminar la entrada desde el detalle SHALL seguir dejando «Registros», con «Entrada eliminada · Deshacer».

#### Scenario: Cerrar y volver al resultado
- **WHEN** desde el resultado, con «Falladas» desplegado, se abre una pregunta y se cierra el detalle con ✕
- **THEN** se ve el resultado con «Falladas» desplegado y la URL es `/tests/repaso/<id>/resultado`

#### Scenario: Cerrar y volver a la lista
- **WHEN** desde `/tests/se-resisten` se abre una entrada y se cierra el detalle con ✕
- **THEN** se ve la lista y la URL es `/tests/se-resisten`

#### Scenario: Abierto desde Tests
- **WHEN** en Tests se abre una entrada de «Se te resisten» y se pulsa `Esc`
- **THEN** se vuelve a Tests

#### Scenario: Tras pasar a otra entrada
- **WHEN** se abre una entrada desde el resultado, se pasa a la siguiente y se pulsa `Esc`
- **THEN** se vuelve al resultado

#### Scenario: Abierto desde Registros
- **WHEN** se abre una entrada desde «Registros» y se cierra
- **THEN** la URL queda en `/`
