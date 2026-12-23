# layout Specification

## Purpose
El marco común de las pantallas privadas de la SPA: menú lateral, cabecera y zona de contenido, y cómo se comportan al navegar entre secciones y al desplazar.

## Requirements

### Requirement: Menú lateral fijo en escritorio
Desde 900 px de ancho, el menú lateral SHALL ocupar todo el alto de la ventana y quedarse fijo mientras se desplaza el
contenido, de modo que la marca, sus acciones, la navegación, «Ajustes» y «Cerrar sesión» se vean siempre. Su
contenido SHALL estar en la misma posición en todas las secciones, sea cual sea la cabecera de cada pantalla. Si la
ventana es más baja que el menú, el menú SHALL desplazarse por dentro, sin desplazar la página.

#### Scenario: Desplazar una lista larga
- **WHEN** a 1280 × 800 px se desplaza «Registros» hasta el final de una lista de 60 entradas
- **THEN** la marca, la navegación, «Ajustes» y «Cerrar sesión» siguen a la vista y en el mismo sitio

#### Scenario: Cambiar de sección
- **WHEN** a 1280 px se pasa de «Registros» (con el buscador en la cabecera) a «Métricas» y después a «Ajustes»
- **THEN** la marca, «Nueva entrada», la navegación y el pie del menú no se mueven ni un píxel

#### Scenario: Ventana baja
- **WHEN** la ventana mide 1280 × 560 px
- **THEN** el menú lateral se desplaza por dentro y la página no gana desplazamiento por su causa

### Requirement: Ancho en pantallas grandes
Desde 900 px de ancho, el contenido de «Registros», «Pendientes», «Clases» y la pantalla de una clase SHALL ocupar todo
el ancho de la zona de contenido hasta un máximo de 1600 px. Por encima de ese ancho, el contenido SHALL quedar centrado
en la zona de contenido, con el mismo margen a cada lado, y el título de la pantalla SHALL alinearse con él. En
«Registros», el ancho que se gana SHALL repartirse a partes iguales entre «Lo que dije» y «Cómo se dice». Con el detalle
de una entrada abierto en vista dividida, el máximo SHALL ampliarse con el ancho del panel del detalle.

#### Scenario: Pantalla de 1920 px
- **WHEN** se abre «Registros» en una ventana de 1920 × 1080 px
- **THEN** la tabla ocupa el ancho de la zona de contenido, sin hueco vacío a la derecha
- **AND** «Lo que dije» y «Cómo se dice» tienen el mismo ancho

#### Scenario: Pantalla de 2560 px
- **WHEN** se abre «Registros» en una ventana de 2560 × 1440 px
- **THEN** la tabla mide 1600 px y queda centrada, con el mismo margen a su izquierda y a su derecha
- **AND** el título «Registros» empieza en el mismo borde izquierdo que la barra de filtros y la tabla

#### Scenario: Pantalla de 1280 px
- **WHEN** se abre «Registros» en una ventana de 1280 × 800 px
- **THEN** la tabla ocupa todo el ancho de la zona de contenido, como hasta ahora

### Requirement: Menú de la cuenta
El menú de la cuenta SHALL ofrecer «Ajustes» encima de «Cerrar sesión». En el móvil, en el menú «Más opciones» de la
barra superior (también en el de la pantalla de una clase y la clase en curso), «Ajustes» SHALL ir en una línea, con
su icono, seguido de un separador y de «Cerrar sesión»; al pulsarlo, el menú SHALL cerrarse y abrirse `/ajustes`. En
escritorio, «Ajustes» SHALL ir al pie del menú lateral, encima de «Cerrar sesión», y SHALL marcarse como página actual,
con el fondo amarillo suave, en `/ajustes` y en sus apartados. El menú «Más opciones» SHALL crecer desde su botón,
anclado a su esquina superior derecha.

#### Scenario: Menú en el móvil
- **WHEN** en `/` a 390 px se pulsa «Más opciones»
- **THEN** el menú muestra «Ajustes», un separador y «Cerrar sesión» con «Solo en este dispositivo», en ese orden

#### Scenario: Abrir Ajustes desde el menú
- **WHEN** en `/metricas` a 390 px se pulsa «Más opciones» y después «Ajustes»
- **THEN** el menú se cierra y se abre la pantalla «Ajustes» en `/ajustes`

#### Scenario: Menú de una clase
- **WHEN** en la pantalla de una clase, a 390 px, se pulsa «Más opciones»
- **THEN** el menú muestra «Ajustes» encima de «Cerrar sesión»

#### Scenario: Pie del menú lateral
- **WHEN** se abre `/ajustes/etiquetas` a 1280 px
- **THEN** al pie del menú lateral se ven «Ajustes», marcado como página actual, y debajo «Cerrar sesión»

### Requirement: Secciones de la navegación principal
La navegación principal SHALL tener, en este orden, «Registros», «Clases», «Tests» y «Métricas»: en el móvil, en la
barra inferior, repartidas a partes iguales en todo el ancho; en escritorio, en el menú lateral. MUST NOT incluir
«Etiquetas», que está en Ajustes. La sección actual SHALL marcarse como página actual. En Ajustes y sus apartados,
ninguna sección de la navegación principal SHALL marcarse.

#### Scenario: Cuatro secciones
- **WHEN** con la sesión iniciada se abre `/` a 390 px y a 1280 px
- **THEN** la navegación principal tiene «Registros», «Clases», «Tests» y «Métricas», en ese orden, y no «Etiquetas»

#### Scenario: Barra inferior repartida
- **WHEN** se abre `/` a 390 px
- **THEN** las cuatro secciones de la barra inferior tienen el mismo ancho y ocupan toda la barra

#### Scenario: Tests marcada
- **WHEN** se abre `/tests` a 390 px y a 1280 px
- **THEN** «Tests» está marcada como página actual

#### Scenario: Dentro de Ajustes
- **WHEN** se abre `/ajustes/etiquetas` a 1280 px
- **THEN** ninguna sección de la navegación principal está marcada como página actual
