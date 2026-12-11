## MODIFIED Requirements

### Requirement: Filtros de «Registros»
«Registros» SHALL poder filtrarse por cinco filtros, siempre en este orden: **Periodo**, **Tipo**, **Etiquetas**,
**Clase** y **Pendientes**.
- Periodo: «Esta semana» (de lunes a domingo), «Este mes» (del día 1 al último), «Últimos 3 meses» (desde el mismo día
  de hace tres meses hasta hoy) o «Personalizado» con «Desde» y «Hasta», todo en la zona del dispositivo y con los dos
  días incluidos. Con una sola fecha, el periodo queda abierto por el otro lado; sin ninguna, no hay filtro de periodo.
  «Hasta» MUST NOT poder ser anterior a «Desde».
- Tipo: Error o Mejora; «Todos» es sin filtro.
- Etiquetas: una o varias del catálogo y, al final, «Sin etiqueta»; salen las entradas que tengan cualquiera de ellas
  o, con «Sin etiqueta», las que no tienen ninguna.
- Clase: una sola clase o «Sin clase»; «Todas las clases» es sin filtro.
- Pendientes: solo las entradas pendientes de completar, con el mismo criterio que la pantalla «Pendientes».

Los filtros SHALL combinarse entre sí (una entrada cumple todos los activos). El listado MUST mantener el orden de la
más reciente a la más antigua y la carga por tandas de «Registros».

#### Scenario: Filtros combinados
- **WHEN** se eligen «Este mes», «Error» y las etiquetas «Gramática» y «Tiempos verbales»
- **THEN** el listado muestra solo los errores de este mes que tienen «Gramática» o «Tiempos verbales», de la más
  reciente a la más antigua

#### Scenario: Rango abierto
- **WHEN** en «Personalizado» solo se indica «Desde» 1 de octubre
- **THEN** el listado muestra las entradas del 1 de octubre en adelante

#### Scenario: Hasta anterior a desde
- **WHEN** «Desde» es el 15 de octubre
- **THEN** el selector de «Hasta» no permite elegir un día anterior al 15 de octubre

#### Scenario: Sin etiqueta
- **WHEN** se elige «Sin etiqueta» en el filtro de etiquetas
- **THEN** el listado muestra solo las entradas sin ninguna etiqueta

#### Scenario: Sin etiqueta y una etiqueta
- **WHEN** se eligen «Gramática» y «Sin etiqueta»
- **THEN** el listado muestra las entradas con «Gramática» y las que no tienen ninguna etiqueta

### Requirement: Valor de cada filtro activo
El valor de un filtro activo SHALL ser, en móvil y en escritorio: el atajo («Esta semana», «Este mes», «Últimos 3
meses») o el rango «1 oct – 31 oct» («Desde 1 oct» o «Hasta 31 oct» si es abierto); «Error» o «Mejora»; la primera
etiqueta elegida en el orden del catálogo, con «Sin etiqueta» detrás de todas, seguida de «+N» si hay más; el nombre de
la clase (su título o «Clase del vie 3 oct») o «Sin clase»; y «Pendientes».

#### Scenario: Varias etiquetas
- **WHEN** están elegidas «Gramática» y «Tiempos verbales»
- **THEN** el valor del filtro es «Gramática +1»

#### Scenario: Solo sin etiqueta
- **WHEN** solo está elegida «Sin etiqueta»
- **THEN** el valor del filtro es «Sin etiqueta» y en escritorio el chip dice «Etiquetas · Sin etiqueta»

#### Scenario: Una etiqueta y sin etiqueta
- **WHEN** están elegidas «Sin etiqueta» y «Gramática»
- **THEN** el valor del filtro es «Gramática +1»

## ADDED Requirements

### Requirement: «Sin etiqueta» en el filtro de etiquetas
El filtro de etiquetas SHALL ofrecer «Sin etiqueta» detrás de las etiquetas del catálogo: en el panel del móvil, como
un chip conmutable más de la sección «Etiquetas»; en el desplegable de escritorio, como una casilla más, que «Limpiar»
también desmarca. Cuenta como una etiqueta elegida más en el número del chip de escritorio («Etiquetas · 2») y en «Ver
N entradas». «Sin etiqueta» MUST NOT quitarse del filtro al recargar el catálogo de etiquetas.

#### Scenario: Elegir «Sin etiqueta» en el móvil
- **WHEN** en el panel de filtros se marca el chip «Sin etiqueta» y el pie dice «Ver 4 entradas»
- **THEN** al pulsarlo el listado muestra las 4 entradas sin etiquetas y el chip activo dice «Sin etiqueta»

#### Scenario: Elegir «Sin etiqueta» en escritorio
- **WHEN** en el desplegable de «Etiquetas» se marcan «Gramática» y «Sin etiqueta»
- **THEN** el chip dice «Etiquetas · 2» y el listado muestra las entradas con «Gramática» y las que no tienen etiquetas
