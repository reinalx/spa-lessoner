# layout Specification

## Purpose
El marco común de las pantallas privadas de la SPA: menú lateral, cabecera y zona de contenido, y cómo se comportan al navegar entre secciones y al desplazar.

## Requirements

### Requirement: Secciones todavía no disponibles
Las secciones de la navegación que aún no están hechas («Métricas» y «Etiquetas») SHALL mostrar su título y, debajo,
«Todavía no está disponible» y una frase de lo que habrá: en «Métricas», «Aquí verás qué tipo de error repites más y
cómo evolucionan tus errores con el tiempo.»; en «Etiquetas», «Aquí podrás crear, renombrar y eliminar tus
etiquetas.». El texto SHALL ir alineado a la izquierda, sin tarjeta ni icono, y MUST NOT mencionar historias, el MVP ni
otros términos del desarrollo.

#### Scenario: Métricas
- **WHEN** se abre «Métricas»
- **THEN** se ven «Métricas», «Todavía no está disponible» y «Aquí verás qué tipo de error repites más y cómo
  evolucionan tus errores con el tiempo.», sin icono ni la palabra «MVP»

### Requirement: Menú lateral fijo en escritorio
Desde 900 px de ancho, el menú lateral SHALL ocupar todo el alto de la ventana y quedarse fijo mientras se desplaza el
contenido, de modo que la marca, sus acciones, la navegación y «Cerrar sesión» se vean siempre. Su contenido SHALL estar
en la misma posición en todas las secciones, sea cual sea la cabecera de cada pantalla. Si la ventana es más baja que el
menú, el menú SHALL desplazarse por dentro, sin desplazar la página.

#### Scenario: Desplazar una lista larga
- **WHEN** a 1280 × 800 px se desplaza «Registros» hasta el final de una lista de 60 entradas
- **THEN** la marca, la navegación y «Cerrar sesión» siguen a la vista y en el mismo sitio

#### Scenario: Cambiar de sección
- **WHEN** a 1280 px se pasa de «Registros» (con el buscador en la cabecera) a «Etiquetas»
- **THEN** la marca, «Nueva entrada» y la navegación no se mueven ni un píxel

#### Scenario: Ventana baja
- **WHEN** la ventana mide 1280 × 560 px
- **THEN** el menú lateral se desplaza por dentro y la página no gana desplazamiento por su causa

### Requirement: Ancho en pantallas grandes
Desde 900 px de ancho, el contenido de «Registros», «Pendientes», «Clases», la pantalla de una clase y las secciones
todavía no disponibles SHALL ocupar todo el ancho de la zona de contenido hasta un máximo de 1600 px. Por encima de ese
ancho, el contenido SHALL quedar centrado en la zona de contenido, con el mismo margen a cada lado, y el título de
la pantalla SHALL alinearse con él. En «Registros», el
ancho que se gana SHALL repartirse a partes iguales entre «Lo que dije» y «Cómo se dice». Con el detalle de una entrada
abierto en vista dividida, el máximo SHALL ampliarse con el ancho del panel del detalle.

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
