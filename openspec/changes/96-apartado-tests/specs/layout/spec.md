## REMOVED Requirements

### Requirement: Navegación principal
**Reason**: la navegación pasa a tener cuatro secciones, con «Tests» entre «Clases» y «Métricas».
**Migration**: lo sustituye «Secciones de la navegación principal», con las mismas reglas y «Tests».

## ADDED Requirements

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
