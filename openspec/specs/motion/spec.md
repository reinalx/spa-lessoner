# motion Specification

## Purpose
Cómo se mueven las piezas comunes de la interfaz de Lessoner (hojas, diálogos, desplegables, pulsación, listas y marcas), con qué duraciones, y cómo se comportan con la preferencia de movimiento reducido.

## Requirements

### Requirement: Hojas inferiores que entran y salen
Las hojas inferiores SHALL entrar desplazándose desde el borde inferior hasta su sitio en unos 300 ms, con una curva
que arranca rápido y frena al final, y SHALL salir hacia abajo en unos 200 ms. El velo SHALL aparecer y desaparecer con
un fundido a la vez que la hoja. Arrastrar la hoja para cerrarla SHALL seguir al dedo y, al soltar, SHALL terminar el
cierre o volver a su sitio con la misma curva. Una hoja que empieza a cerrarse MUST NOT bloquear la interfaz más de lo
que dura su salida.

#### Scenario: Abrir y cerrar la hoja «Nueva entrada»
- **WHEN** a 390 px se pulsa «Añadir» y después «Cerrar»
- **THEN** la hoja sube desde abajo en unos 300 ms y, al cerrarla, baja en unos 200 ms mientras el velo se desvanece

### Requirement: Diálogos que aparecen y desaparecen
Los diálogos centrados SHALL aparecer con un fundido y una escala de 0,97 a 1 en unos 180 ms, desde su centro, y SHALL
desaparecer en unos 150 ms. Abrir «Nueva entrada» con la tecla N MUST NOT animar la escala: como mucho, un fundido de
120 ms.

#### Scenario: Abrir con el botón
- **WHEN** en escritorio se pulsa «Nueva entrada»
- **THEN** el diálogo aparece con un fundido y una escala breve

#### Scenario: Abrir con la tecla N
- **WHEN** en escritorio se pulsa N
- **THEN** el diálogo aparece sin escala, como mucho con un fundido de 120 ms

### Requirement: Desplegables desde su origen
Los desplegables y menús (filtros, «Opciones de la entrada», «Más opciones», selectores) SHALL crecer desde el elemento
que los abre, con un fundido y una escala de 0,96 a 1 en unos 150 ms, y SHALL cerrarse en unos 120 ms.

#### Scenario: Desplegable de un filtro
- **WHEN** en escritorio se pulsa el chip «Etiquetas»
- **THEN** su desplegable aparece creciendo desde la esquina pegada al chip, no desde su centro

### Requirement: Respuesta al pulsar y al pasar el puntero
Los botones, chips, filas de la tabla, tarjetas y enlaces de la navegación SHALL responder al pulsarlos con una escala
de 0,97 durante unos 120 ms. Con un puntero fino (ratón o trackpad), SHALL cambiar de fondo al pasar por encima en unos
120 ms. En pantallas táctiles, el estado de «pasar por encima» MUST NOT quedarse marcado tras tocar.

#### Scenario: Pulsar un botón
- **WHEN** se mantiene pulsado «Guardar»
- **THEN** el botón se ve un poco más pequeño hasta soltarlo

#### Scenario: Pasar el ratón por una fila
- **WHEN** en escritorio el ratón pasa por una fila de la tabla de «Registros»
- **THEN** la fila cambia de fondo

#### Scenario: Tocar en el móvil
- **WHEN** a 390 px se toca un chip de etiqueta y se levanta el dedo
- **THEN** el chip no se queda con el fondo de «pasar por encima»

### Requirement: Despliegue de la explicación y las etiquetas
Al pulsar «Añadir explicación y etiquetas» (o «Añadir explicación»), el bloque SHALL desplegarse con una transición de
altura de unos 200 ms y el resto del formulario SHALL desplazarse con él, sin saltos.

#### Scenario: Desplegar en el diálogo
- **WHEN** en el diálogo «Nueva entrada» se pulsa «Añadir explicación y etiquetas»
- **THEN** la explicación y las etiquetas aparecen creciendo en unos 200 ms y el pie baja con ellas

### Requirement: Entradas que aparecen y desaparecen del listado
Una entrada recién guardada SHALL aparecer en el listado con un fundido de unos 200 ms, además del resaltado que ya
tiene. Una entrada eliminada SHALL desvanecerse y plegar su hueco en unos 200 ms, y las de debajo SHALL subir con ese
pliegue, sin saltar.

#### Scenario: Eliminar una tarjeta
- **WHEN** a 390 px se elimina una entrada desde su menú
- **THEN** su tarjeta se desvanece y se pliega, y las siguientes suben con ella

### Requirement: Latido de la marca de pendiente
Donde una entrada pendiente se marque con un punto ámbar, el punto SHALL latir: un anillo del mismo color que crece y
se desvanece en unos 1,4 s, cada 4 s, al mismo ritmo en todas las marcas de la pantalla.

#### Scenario: Varias pendientes
- **WHEN** a 390 px hay tres tarjetas pendientes a la vista
- **THEN** sus puntos laten a la vez, cada 4 s

### Requirement: Movimiento reducido
Con la preferencia de movimiento reducido, MUST NOT haber desplazamientos, escalas ni latidos: las piezas SHALL
aparecer y desaparecer al momento o, como mucho, con un fundido de 150 ms.

#### Scenario: Hoja con movimiento reducido
- **WHEN** con la preferencia de movimiento reducido se abre la hoja «Nueva entrada»
- **THEN** la hoja aparece en su sitio sin subir desde abajo

#### Scenario: Pendientes con movimiento reducido
- **WHEN** con la preferencia de movimiento reducido hay tarjetas pendientes
- **THEN** sus puntos ámbar no laten
