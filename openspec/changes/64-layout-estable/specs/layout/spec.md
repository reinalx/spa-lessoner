## Purpose

El marco común de las pantallas privadas de la SPA: menú lateral, cabecera y zona de contenido, y cómo se comportan al navegar entre secciones y al desplazar.

## ADDED Requirements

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
