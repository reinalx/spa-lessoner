## ADDED Requirements

### Requirement: Filtros de «Registros»
«Registros» SHALL poder filtrarse por cinco filtros, siempre en este orden: **Periodo**, **Tipo**, **Etiquetas**,
**Clase** y **Pendientes**.
- Periodo: «Esta semana» (de lunes a domingo), «Este mes» (del día 1 al último), «Últimos 3 meses» (desde el mismo día
  de hace tres meses hasta hoy) o «Personalizado» con «Desde» y «Hasta», todo en la zona del dispositivo y con los dos
  días incluidos. Con una sola fecha, el periodo queda abierto por el otro lado; sin ninguna, no hay filtro de periodo.
  «Hasta» MUST NOT poder ser anterior a «Desde».
- Tipo: Error o Mejora; «Todos» es sin filtro.
- Etiquetas: una o varias del catálogo; salen las entradas que tengan cualquiera de ellas.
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

### Requirement: Filtros en el móvil
Por debajo de 900 px, el encabezado de «Registros» SHALL mostrar, entre «Buscar» y «Más opciones», el botón de filtros
(icono de líneas) con el nombre accesible «Filtros» o «Filtros, N activos» («1 activo») y, con filtros activos, un
distintivo negro con el número de filtros activos (las etiquetas cuentan como un filtro). Al pulsarlo SHALL abrirse un
panel en hoja inferior alta con el título «Filtros», «Quitar filtros», el botón «Cerrar sin aplicar» (✕) y las
secciones, en este orden: «Periodo» (chips «Esta semana», «Este mes», «Últimos 3 meses» y «Personalizado»; tocar el
marcado lo desmarca; «Personalizado» muestra «Desde» y «Hasta»), «Tipo» («Todos», «Error», «Mejora»), «Etiquetas» (la
ayuda «Salen las que tengan cualquiera de las elegidas.» y un chip conmutable con ✓ por etiqueta), «Clase» (desplegable
que muestra «Todas las clases» o la elegida) y «Pendientes» («Solo las que falta completar» con un interruptor). El pie
SHALL mostrar «Ver N entradas» («Ver 1 entrada»; «Ninguna entrada» si es 0), con N actualizado mientras se elige.
Los cambios del panel MUST aplicarse solo al pulsar el botón del pie; «Quitar filtros» del panel desmarca todo en el
panel, y cerrarlo con ✕, tocando fuera o con Escape MUST NOT cambiar los filtros aplicados.

#### Scenario: Aplicar desde el panel
- **WHEN** en el panel se marcan «Este mes» y «Gramática» y el pie dice «Ver 12 entradas»
- **THEN** al pulsarlo se cierra el panel, el listado muestra esas 12 entradas y el botón de filtros muestra «2»

#### Scenario: Cerrar sin aplicar
- **WHEN** se cambian filtros en el panel y se cierra con ✕
- **THEN** los filtros aplicados y el listado no cambian, y al reabrir el panel muestra los aplicados

#### Scenario: Ninguna entrada
- **WHEN** lo elegido en el panel no deja ninguna entrada
- **THEN** el pie dice «Ninguna entrada»

### Requirement: Filtros activos en el móvil
Por debajo de 900 px y con algún filtro activo, bajo el encabezado SHALL verse una fila desplazable en horizontal con un
chip oscuro por filtro activo, en el orden de los filtros, con su valor y un botón ✕ con el nombre «Quitar filtro
<valor>»; debajo, «N entradas» («1 entrada») a la izquierda y «Quitar filtros» a la derecha. El ✕ de un chip MUST
quitar solo ese filtro y «Quitar filtros» todos, al momento. Sin filtros activos no se ve nada de esto.

#### Scenario: Quitar un filtro
- **WHEN** están activos «Este mes» y «Gramática» y se pulsa «Quitar filtro Gramática»
- **THEN** solo queda «Este mes», el listado se actualiza y el distintivo pasa a «1»

### Requirement: Filtros en escritorio
Desde 900 px, bajo el título «Registros» SHALL verse los chips «Periodo», «Tipo», «Etiquetas», «Clase» y
«Pendientes». Un chip inactivo es blanco con su nombre; uno activo es oscuro con su valor. Cada chip salvo
«Pendientes» SHALL abrir un desplegable de 300 px cuyo cambio se aplica al momento: Periodo (los atajos y
«Personalizado» con «Desde» y «Hasta»), Tipo, Etiquetas (la ayuda «Salen las que tengan cualquiera de las elegidas.»
y una lista marcable con ✓) y Clase. «Pendientes» se activa y desactiva al pulsarlo. Con algún filtro activo, a la
derecha de los chips SHALL verse «N entradas» y «Quitar filtros».

#### Scenario: Etiquetas en escritorio
- **WHEN** en el desplegable de «Etiquetas» se marcan «Gramática» y «Tiempos verbales»
- **THEN** el listado se actualiza con cada marca y el chip queda oscuro con «Gramática +1»

#### Scenario: Periodo personalizado en escritorio
- **WHEN** en «Periodo» se elige «Personalizado» con «Desde» 1 de octubre y «Hasta» 31 de octubre
- **THEN** el chip queda oscuro con «1 oct – 31 oct» y el listado muestra solo esos días

### Requirement: Valor de cada filtro activo
El valor de un filtro activo SHALL ser, en móvil y en escritorio: el atajo («Esta semana», «Este mes», «Últimos 3
meses») o el rango «1 oct – 31 oct» («Desde 1 oct» o «Hasta 31 oct» si es abierto); «Error» o «Mejora»; la primera
etiqueta elegida en el orden del catálogo, seguida de «+N» si hay más; el nombre de la clase (su título o «Clase del
vie 3 oct») o «Sin clase»; y «Pendientes».

#### Scenario: Varias etiquetas
- **WHEN** están elegidas «Gramática» y «Tiempos verbales»
- **THEN** el valor del filtro es «Gramática +1»

### Requirement: Sin resultados con filtros
Si hay filtros activos y ninguna entrada los cumple, «Registros» SHALL mostrar una tarjeta con un icono de filtro sobre
círculo gris, «Ninguna entrada con estos filtros», «Prueba con otro periodo o quita alguno de los filtros.» y el botón
«Quitar filtros», que quita todos. MUST NOT mostrar el vacío «Aún no hay entradas», que queda para cuando no hay
filtros. Los chips activos y «0 entradas» siguen visibles.

#### Scenario: Sin resultados
- **WHEN** el filtro «Últimos 3 meses» no deja ninguna entrada
- **THEN** se ve «Ninguna entrada con estos filtros» y, al pulsar «Quitar filtros», el listado completo

### Requirement: Filtros recordados mientras la app está abierta
Los filtros aplicados SHALL mantenerse al ir a otra pestaña, a «Pendientes» o al detalle de una entrada y volver a
«Registros». Al recargar la página o abrir la app de nuevo, «Registros» MUST arrancar sin filtros. Si una etiqueta o
una clase del filtro deja de existir, MUST quitarse del filtro.

#### Scenario: Volver a la tabla
- **WHEN** con «Este mes» activo se va a «Clases» y se vuelve a «Registros»
- **THEN** «Este mes» sigue activo y el listado sigue filtrado

#### Scenario: Recargar
- **WHEN** con filtros activos se recarga la página
- **THEN** «Registros» se muestra sin filtros

### Requirement: Listado filtrado y resto de «Registros»
Con filtros activos, el error de carga SHALL ser el de «Registros» («No se han podido cargar tus entradas.» con
«Reintentar») y MUST conservar los filtros; las flechas ‹ › del detalle MUST recorrer solo las entradas filtradas; y la
banda de pendientes del móvil SHALL seguir viéndose, con el número de todas las pendientes, salvo en «Sin resultados».

#### Scenario: Error con filtros
- **WHEN** falla la carga con filtros activos y se pulsa «Reintentar»
- **THEN** se vuelve a pedir el listado con los mismos filtros, que siguen visibles

#### Scenario: Detalle con filtros
- **WHEN** con el filtro «Mejora» se abre el detalle de una entrada y se pulsa ›
- **THEN** se abre la siguiente mejora del listado filtrado
