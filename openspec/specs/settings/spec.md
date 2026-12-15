# settings Specification

## Purpose
La pantalla «Ajustes» de la SPA: reúne en un solo sitio, agrupada por secciones, la configuración de la app, a la que
se entra desde el menú de la cuenta y de la que se vuelve a la pantalla en la que se estaba.

## Requirements

### Requirement: Pantalla «Ajustes»
La ruta `/ajustes` SHALL mostrar el título «Ajustes» y sus apartados agrupados por secciones. Cada sección SHALL tener
un encabezado en versalitas pequeñas y una lista con sus apartados; cada apartado SHALL mostrarse como una fila con su
icono, su nombre, una descripción breve y una flecha, y SHALL abrir su pantalla al pulsarlo. De momento SHALL haber una
sola sección, «Registros», con un único apartado, «Etiquetas», con la descripción «Crea, renombra y elimina tus
etiquetas», que abre `/ajustes/etiquetas`. Ajustes MUST NOT pedir datos a la API, así que no tiene estados de carga ni
de error. En escritorio, el contenido SHALL tener un ancho máximo de 640 px.

#### Scenario: Abrir Ajustes
- **WHEN** con la sesión iniciada se abre `/ajustes`
- **THEN** se ven el título «Ajustes», la sección «Registros» y en ella el apartado «Etiquetas» con «Crea, renombra y
  elimina tus etiquetas»
- **AND** no se envía ninguna petición a la API para mostrarla

#### Scenario: Abrir un apartado
- **WHEN** en Ajustes se pulsa «Etiquetas»
- **THEN** se abre `/ajustes/etiquetas` con la pantalla «Etiquetas»

#### Scenario: Ancho en escritorio
- **WHEN** se abre `/ajustes` en una ventana de 1280 × 800 px
- **THEN** la lista de apartados mide como mucho 640 px de ancho

### Requirement: Secciones y apartados que se añaden
Ajustes SHALL construirse a partir de una lista ordenada de secciones, cada una con sus apartados (nombre, descripción,
icono y destino), de modo que añadir un apartado a una sección existente o una sección nueva solo requiera añadirlo a
esa lista, sin cambiar la pantalla. Las secciones y sus apartados SHALL mostrarse en el orden de la lista.

#### Scenario: Una sección más
- **WHEN** la lista declara, tras «Registros», la sección «General» con el apartado «Idioma»
- **THEN** Ajustes muestra «Registros» con «Etiquetas» y, debajo, «General» con «Idioma», con el mismo aspecto

### Requirement: Entrar en Ajustes y volver
«Ajustes» SHALL abrirse desde el menú de la cuenta. En el móvil, Ajustes SHALL ser una subpantalla a pantalla completa,
sin barra superior de la sección, sin navegación inferior y sin botón flotante, con un botón «Volver» («‹») junto al
título que lleva a la pantalla desde la que se abrió Ajustes, con su ruta y sus parámetros de búsqueda. Si Ajustes se
abrió directamente (por un enlace, un marcador o al recargar), «Volver» SHALL llevar a Registros (`/`). Volver MUST NOT
dejar Ajustes por delante en el historial: el botón atrás del navegador, después, no vuelve a Ajustes. En escritorio,
Ajustes SHALL verse con el menú lateral y sin «Volver».

#### Scenario: Volver a la pantalla anterior
- **WHEN** a 390 px, en `/clases`, se abre Ajustes desde «Más opciones» y se pulsa «Volver»
- **THEN** se vuelve a `/clases`

#### Scenario: Volver con filtros
- **WHEN** a 390 px, en `/?tipo=error`, se abre Ajustes, se entra en «Etiquetas», se pulsa «Volver a Ajustes» y
  después «Volver»
- **THEN** se vuelve a `/?tipo=error`

#### Scenario: Ajustes abierto directamente
- **WHEN** a 390 px se abre `/ajustes` desde un marcador y se pulsa «Volver»
- **THEN** se abre Registros en `/`

#### Scenario: Subpantalla en el móvil
- **WHEN** se abre `/ajustes` a 390 px
- **THEN** no se ven la navegación inferior ni el botón flotante «Añadir», y sí «Volver»

#### Scenario: Escritorio
- **WHEN** se abre `/ajustes` a 1280 px
- **THEN** se ve el menú lateral, con «Ajustes» marcado como la pantalla actual, y no se ve «Volver»
