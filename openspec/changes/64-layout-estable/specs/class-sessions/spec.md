## MODIFIED Requirements

### Requirement: Estados del listado
Mientras no tiene datos, la pestaña SHALL mostrar un esqueleto con la forma de lo que va a cargar (tarjetas por debajo
de 900 px; desde 900 px, la tabla con sus cabeceras y filas esqueleto) y anunciar «Cargando tus clases…» a los lectores
de pantalla; durante un refresco MUST NOT volver al esqueleto. Sin clases finalizadas, SHALL mostrar «Aún no tienes
clases» bajo «Empezar clase». Si la carga falla sin datos previos, SHALL mostrar «No se han podido cargar tus clases.»
con «Reintentar».

#### Scenario: Cargando
- **WHEN** se abre «Clases» a 390 px y el servidor aún no ha respondido
- **THEN** se ve el esqueleto de tarjetas y los lectores de pantalla anuncian «Cargando tus clases…»

#### Scenario: Cargando en escritorio
- **WHEN** se abre «Clases» a 1280 px y el servidor aún no ha respondido
- **THEN** se ve la tabla con las cabeceras Fecha, Clase, Duración, Errores, Mejoras y Pendientes y filas esqueleto
- **AND** al llegar los datos las cabeceras no cambian de sitio

#### Scenario: Sin clases
- **WHEN** el propietario no tiene ninguna clase finalizada
- **THEN** se ve «Aún no tienes clases» y, encima, «Empezar clase»

#### Scenario: Error y reintento
- **WHEN** falla la carga del listado
- **THEN** se ve «No se han podido cargar tus clases.» y «Reintentar», que vuelve a pedirlo
