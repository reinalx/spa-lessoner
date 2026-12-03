## ADDED Requirements

### Requirement: Cambiar de filtro sin vaciar el listado
Al cambiar un filtro, en móvil o en escritorio, mientras llega el resultado nuevo la SPA SHALL seguir mostrando el
listado anterior atenuado, con una barra fina de progreso sobre él, y MUST NOT sustituirlo por esqueletos. Mientras
tanto, el contador de entradas SHALL decir «Filtrando…» y MUST NOT mostrar el total anterior. Los esqueletos SHALL
quedar solo para la primera carga, cuando aún no hay ninguna entrada que mostrar. Si el filtro nuevo falla, SHALL verse
el aviso de error de «Registros» como en la primera carga.

#### Scenario: Elegir una etiqueta en escritorio
- **WHEN** «Registros» muestra 7 entradas y se marca la etiqueta «Gramática»
- **THEN** mientras responde el servidor se ven las 7 entradas atenuadas con la barra de progreso y el contador dice
  «Filtrando…»
- **AND** al llegar la respuesta se ven las 3 entradas de «Gramática» sin atenuar y el contador dice «3 entradas»

#### Scenario: Primera carga
- **WHEN** se abre «Registros» y aún no ha llegado ninguna entrada
- **THEN** se ven los esqueletos, como hasta ahora

### Requirement: Columnas estables en la tabla de «Registros»
Desde 900 px, las columnas «Fecha», «Tipo», «Etiquetas» y la de acciones de la tabla de «Registros» SHALL tener un
ancho fijo, y «Lo que dije» y «Cómo se dice» SHALL repartirse el resto. El ancho de las columnas MUST NOT cambiar entre
el esqueleto y los datos, al filtrar o al cargar la tanda siguiente.

#### Scenario: Del esqueleto a los datos
- **WHEN** la tabla pasa de las filas esqueleto a las entradas
- **THEN** las cabeceras «Fecha», «Tipo», «Lo que dije», «Cómo se dice» y «Etiquetas» no cambian de posición

#### Scenario: Filtrar
- **WHEN** se aplica un filtro que deja solo entradas con frases cortas
- **THEN** las columnas mantienen el mismo ancho que antes de filtrar
