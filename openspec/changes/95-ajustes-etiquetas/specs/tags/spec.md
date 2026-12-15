## MODIFIED Requirements

### Requirement: Pantalla «Etiquetas»
La gestión de etiquetas SHALL estar en Ajustes, en `/ajustes/etiquetas`. Su cabecera SHALL mostrar el título
«Etiquetas», debajo el total de etiquetas («13 etiquetas», «1 etiqueta») y, a la derecha, el botón «Nueva» (en
escritorio, «Nueva etiqueta»). Debajo SHALL ir una lista densa con las etiquetas de `GET /api/tags` en el orden en que
llegan: cada fila, de 44 px de alto (40 px en escritorio), con el nombre y, a la derecha, solo el número de entradas en
cifras tabulares («0», «1», «23»), sin flecha ni lápiz. El nombre accesible de cada fila SHALL ser el nombre y sus
entradas («Gramática, 23 entradas», «Inglés de oficina, 1 entrada», «Ortografía, 0 entradas»). Tras la lista SHALL ir
la nota «El número es cuántas entradas tiene cada etiqueta. Toca una para renombrarla o eliminarla.» (en escritorio,
«Pulsa una…»). Cada fila SHALL abrir la hoja (móvil) o el diálogo (escritorio) de esa etiqueta. En el móvil, la
pantalla SHALL ser una subpantalla a pantalla completa, con el botón «Volver a Ajustes» («‹») a la izquierda del título,
sin navegación inferior y sin el botón flotante de añadir entrada. En escritorio SHALL verse con el menú lateral, con
el enlace «Ajustes» («‹ Ajustes») encima del título, y el contenido SHALL medir como mucho 640 px de ancho. «Volver a
Ajustes» y «‹ Ajustes» SHALL llevar a `/ajustes`, conservando a qué pantalla vuelve Ajustes.

#### Scenario: Lista por uso
- **WHEN** `GET /api/tags` devuelve Tiempos verbales con 31 entradas, Gramática con 23 y Ortografía con 0
- **THEN** se ven en ese orden, con «31», «23» y «0», y el total «3 etiquetas» bajo el título
- **AND** las filas se anuncian como «Tiempos verbales, 31 entradas», «Gramática, 23 entradas» y «Ortografía, 0
  entradas»

#### Scenario: Abrir una etiqueta
- **WHEN** se pulsa la fila «Artículos»
- **THEN** se abre la hoja «Etiqueta» con «Artículos» en el campo «Nombre»

#### Scenario: Volver a Ajustes en el móvil
- **WHEN** a 390 px, en `/ajustes/etiquetas`, se pulsa «Volver a Ajustes»
- **THEN** se abre la pantalla «Ajustes» en `/ajustes`

#### Scenario: Escritorio
- **WHEN** con 13 etiquetas se abre `/ajustes/etiquetas` a 1280 px
- **THEN** se ven el enlace «Ajustes» encima del título, «13 etiquetas» bajo él y el botón «Nueva etiqueta»
- **AND** la lista mide como mucho 640 px de ancho

#### Scenario: Subpantalla en el móvil
- **WHEN** se abre `/ajustes/etiquetas` a 390 px
- **THEN** no se ven la navegación inferior ni el botón flotante «Añadir»

### Requirement: Carga, error y vacío de la pantalla «Etiquetas»
Mientras se piden las etiquetas, la pantalla SHALL mostrar 6 filas de esqueleto del alto de las filas de la lista. Si
la petición falla, SHALL mostrar «No se han podido cargar tus etiquetas.» con «Reintentar», que las vuelve a pedir. Sin
etiquetas, SHALL mostrar «Aún no tienes etiquetas», «Crea una para clasificar tus entradas. También puedes crearlas al
añadir una entrada.» y el botón «Nueva etiqueta». Mientras no hay lista (cargando, error o sin etiquetas), la pantalla
MUST NOT mostrar «Nueva» en la cabecera, el total ni la nota al pie, y SHALL seguir ofreciendo «Volver a Ajustes».

#### Scenario: Cargando
- **WHEN** `GET /api/tags` aún no ha respondido
- **THEN** se ven 6 filas de esqueleto y «Volver a Ajustes», sin «Nueva» ni total

#### Scenario: Error y reintento
- **WHEN** `GET /api/tags` responde `500` y, tras pulsar «Reintentar», `200`
- **THEN** primero se ve «No se han podido cargar tus etiquetas.» y después la lista

#### Scenario: Sin etiquetas
- **WHEN** `GET /api/tags` responde una lista vacía
- **THEN** se ve «Aún no tienes etiquetas» con el botón «Nueva etiqueta», y no «Nueva» en la cabecera

## ADDED Requirements

### Requirement: Dirección antigua de «Etiquetas»
La ruta `/etiquetas` SHALL llevar a `/ajustes/etiquetas` sustituyendo la entrada del historial, de modo que los enlaces
y marcadores antiguos sigan funcionando y el botón atrás del navegador no vuelva a `/etiquetas`.

#### Scenario: Marcador antiguo
- **WHEN** con la sesión iniciada se abre `/etiquetas`
- **THEN** se ve la pantalla «Etiquetas» en `/ajustes/etiquetas`

#### Scenario: Sin sesión
- **WHEN** sin sesión se abre `/etiquetas`
- **THEN** se muestra la pantalla de acceso en `/acceso`
