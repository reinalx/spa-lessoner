## MODIFIED Requirements

### Requirement: Filtros en escritorio
Desde 900 px, bajo el título «Registros» SHALL verse una sola barra con, en este orden: el campo de búsqueda, los chips
«Periodo», «Tipo», «Etiquetas», «Clase» y «Pendientes» y, al final de la fila, un hueco reservado para el contador y
«Quitar filtros». Un chip inactivo es blanco con borde gris y su nombre. Uno activo SHALL llevar fondo amarillo claro y
borde de tinta, con su nombre, « · » y su valor («Periodo · Este mes», «Tipo · Error», «Clase · Sin clase»); en
«Etiquetas», el valor SHALL ser el nombre de la etiqueta si hay una sola («Etiquetas · Gramática») y el número de
etiquetas elegidas si hay varias («Etiquetas · 2»). «Pendientes» activo dice solo «Pendientes».

Cada chip salvo «Pendientes» SHALL abrir un desplegable de 300 px cuyo cambio se aplica al momento:
- «Periodo», «Tipo» y «Clase» son de una sola elección: la opción elegida lleva ✓ a la derecha y el desplegable SHALL
  cerrarse al elegir, salvo «Personalizado», que muestra «Desde» y «Hasta» y deja el desplegable abierto;
- «Etiquetas» es de varias: cada etiqueta SHALL tener una casilla, el desplegable SHALL quedarse abierto mientras se
  marcan y al pie SHALL verse «Con cualquiera de ellas» y el botón «Limpiar», que desmarca todas.

«Pendientes» se activa y desactiva al pulsarlo. Con algún filtro activo, en el hueco de la derecha SHALL verse
«N entradas» y «Quitar filtros» (en tinta, subrayado). Que aparezcan o desaparezcan MUST NOT desplazar los chips.

#### Scenario: Etiquetas en escritorio
- **WHEN** en el desplegable de «Etiquetas» se marcan las casillas de «Gramática» y «Tiempos verbales»
- **THEN** el listado se actualiza con cada marca, el desplegable sigue abierto y el chip dice «Etiquetas · 2» con
  fondo amarillo claro

#### Scenario: Una sola etiqueta
- **WHEN** solo está marcada «Gramática»
- **THEN** el chip dice «Etiquetas · Gramática»

#### Scenario: Limpiar las etiquetas
- **WHEN** con dos etiquetas marcadas se pulsa «Limpiar» al pie del desplegable
- **THEN** se desmarcan las dos y el chip vuelve a «Etiquetas», blanco

#### Scenario: Selección única
- **WHEN** en «Tipo» se elige «Error»
- **THEN** el desplegable se cierra, el foco vuelve al chip y el chip dice «Tipo · Error»

#### Scenario: Periodo personalizado en escritorio
- **WHEN** en «Periodo» se elige «Personalizado» con «Desde» 1 de octubre y «Hasta» 31 de octubre
- **THEN** el chip dice «Periodo · 1 oct – 31 oct» y el listado muestra solo esos días

#### Scenario: Los chips no se mueven
- **WHEN** se activa el primer filtro y aparecen «N entradas» y «Quitar filtros»
- **THEN** ningún chip cambia de posición

### Requirement: Buscador en escritorio
Desde 900 px, el campo de búsqueda SHALL ser el primer elemento de la barra de filtros de «Registros», a la izquierda de
los chips y con su misma altura, con la etiqueta accesible «Buscar en mis entradas», el texto de ejemplo «Buscar frases
y explicaciones», una lupa y, cuando tiene texto, el botón «Borrar la búsqueda». El atajo `/` SHALL indicarse en el
tooltip del campo («Buscar (/)») y MUST NOT dibujarse dentro de él. Pulsar `/` fuera de un campo de texto y sin un
diálogo o menú abierto SHALL enfocar el campo sin escribir la «/».

#### Scenario: Junto a los filtros
- **WHEN** se abre «Registros» a 1280 px
- **THEN** el buscador está en la misma fila que los chips, a su izquierda, y el título «Registros» queda solo en su
  línea

#### Scenario: Atajo para enfocar
- **WHEN** el usuario pulsa `/` en «Registros» sin estar escribiendo en otro campo
- **THEN** el campo de búsqueda queda enfocado, con el texto que tuviera y sin una «/» de más

#### Scenario: Atajo mientras se escribe
- **WHEN** el usuario pulsa `/` dentro de otro campo de texto o con un desplegable de filtros abierto
- **THEN** el campo de búsqueda no se enfoca y la tecla actúa con normalidad

### Requirement: Filtros en el móvil
Por debajo de 900 px, el encabezado de «Registros» SHALL mostrar, entre «Buscar» y «Más opciones», el botón de filtros
(icono de líneas) con el nombre accesible «Filtros» o «Filtros, N activos» («1 activo») y, con filtros activos, un
distintivo negro con el número de filtros activos (las etiquetas cuentan como un filtro). Al pulsarlo SHALL abrirse un
panel en hoja inferior alta con el título «Filtros», el botón «Cerrar sin aplicar» (✕) y, solo si hay algo marcado en el
panel, «Quitar filtros»; y las secciones, en este orden: «Periodo» (chips «Esta semana», «Este mes», «Últimos 3 meses»
y «Personalizado»; tocar el marcado lo desmarca; «Personalizado» muestra «Desde» y «Hasta»), «Tipo» («Todos», «Error»,
«Mejora»), «Etiquetas» (un chip conmutable con ✓ por etiqueta y, debajo, «Con cualquiera de ellas»), «Clase»
(desplegable que muestra «Todas las clases» o la elegida) y «Pendientes» («Solo las que falta completar» con un
interruptor). El pie SHALL mostrar «Ver N entradas» («Ver 1 entrada»; «Ninguna entrada» si es 0), con N actualizado
mientras se elige. Los cambios del panel MUST aplicarse solo al pulsar el botón del pie; «Quitar filtros» del panel
desmarca todo en el panel, y cerrarlo con ✕, tocando fuera o con Escape MUST NOT cambiar los filtros aplicados.

#### Scenario: Aplicar desde el panel
- **WHEN** en el panel se marcan «Este mes» y «Gramática» y el pie dice «Ver 12 entradas»
- **THEN** al pulsarlo se cierra el panel, el listado muestra esas 12 entradas y el botón de filtros muestra «2»

#### Scenario: Cerrar sin aplicar
- **WHEN** se cambian filtros en el panel y se cierra con ✕
- **THEN** los filtros aplicados y el listado no cambian, y al reabrir el panel muestra los aplicados

#### Scenario: Ninguna entrada
- **WHEN** lo elegido en el panel no deja ninguna entrada
- **THEN** el pie dice «Ninguna entrada»

#### Scenario: Panel sin nada marcado
- **WHEN** se abre el panel sin ningún filtro marcado
- **THEN** no se ve «Quitar filtros»; al marcar «Este mes», aparece
