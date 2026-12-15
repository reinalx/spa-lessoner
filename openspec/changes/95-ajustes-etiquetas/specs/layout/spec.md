## ADDED Requirements

### Requirement: Navegación principal
La navegación principal SHALL tener, en este orden, «Registros», «Clases» y «Métricas»: en el móvil, en la barra
inferior, repartidas a partes iguales en todo el ancho; en escritorio, en el menú lateral. MUST NOT incluir
«Etiquetas», que está en Ajustes. La sección actual SHALL marcarse como página actual. En Ajustes y sus apartados,
ninguna sección de la navegación principal SHALL marcarse.

#### Scenario: Tres secciones
- **WHEN** con la sesión iniciada se abre `/` a 390 px y a 1280 px
- **THEN** la navegación principal tiene «Registros», «Clases» y «Métricas», y no «Etiquetas»

#### Scenario: Barra inferior repartida
- **WHEN** se abre `/` a 390 px
- **THEN** las tres secciones de la barra inferior tienen el mismo ancho y ocupan toda la barra

#### Scenario: Dentro de Ajustes
- **WHEN** se abre `/ajustes/etiquetas` a 1280 px
- **THEN** ninguna sección de la navegación principal está marcada como página actual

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

## MODIFIED Requirements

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
