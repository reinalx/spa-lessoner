## MODIFIED Requirements

### Requirement: Acceso para añadir en todas las pantallas privadas
Toda pantalla privada de la SPA SHALL mostrar el acceso para registrar una entrada: el botón flotante «Añadir» sobre la
navegación inferior en móvil y «Nueva entrada» al principio del menú lateral en escritorio. Esto incluye las secciones
principales (Registros, Clases y Métricas), Ajustes y las pantallas que se abren desde ellas, como la clase en curso o
un detalle. En el móvil, las subpantallas a pantalla completa (como Pendientes, Ajustes y sus apartados) no tienen
navegación inferior ni botón flotante; en escritorio sí muestran «Nueva entrada». La pantalla de acceso MUST NOT
mostrarlo. En móvil, el botón flotante MUST NOT tapar el final del contenido: al desplazarse hasta abajo, el último
elemento SHALL quedar por encima del botón.

#### Scenario: Secciones principales
- **WHEN** con la sesión iniciada se abre `/`, `/clases` o `/metricas`
- **THEN** se ve el acceso «Nueva entrada»

#### Scenario: Ajustes en escritorio
- **WHEN** con la sesión iniciada se abre `/ajustes` o `/ajustes/etiquetas` a 1280 px
- **THEN** se ve «Nueva entrada» en el menú lateral

#### Scenario: Ajustes en el móvil
- **WHEN** con la sesión iniciada se abre `/ajustes` o `/ajustes/etiquetas` a 390 px
- **THEN** no se ve el botón flotante «Añadir»

#### Scenario: Pantallas que se añadan
- **WHEN** se revisa la definición de rutas de la app
- **THEN** toda ruta salvo `/acceso` está dentro del layout que muestra el acceso

#### Scenario: Pantalla de acceso
- **WHEN** se abre `/acceso`
- **THEN** no se ve el acceso para añadir

#### Scenario: Final del contenido en móvil
- **WHEN** a 390 px se desplaza hasta el final de una pantalla con contenido
- **THEN** el último elemento queda visible por encima del botón flotante «Añadir»
