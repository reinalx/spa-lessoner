# tags Specification

## Purpose
Clasificar entradas con etiquetas desde la SPA de Lessoner: elegirlas con un toque en los formularios, con las más
usadas primero, y reconocerlas por su nombre allí donde aparezcan.

## Requirements

### Requirement: Selector de etiquetas
Los formularios de entrada SHALL ofrecer «Etiquetas» con las etiquetas del propietario como chips que se eligen y se
quitan con un toque, en el orden en que las devuelve `GET /api/tags` (las más usadas primero). Se SHALL poder elegir
varias. Un chip elegido SHALL verse con fondo amarillo claro, borde de tinta y una marca, y exponer
`aria-pressed="true"`; uno sin elegir, blanco con borde gris y `aria-pressed="false"`. Elegir o quitar una etiqueta MUST
NOT cambiar el orden de los chips.

#### Scenario: Elegir dos etiquetas
- **WHEN** en el formulario se pulsan «Preposiciones» y «Gramática»
- **THEN** los dos chips quedan elegidos, con fondo amarillo claro, borde de tinta y la marca, y los demás no

#### Scenario: Quitar una etiqueta
- **WHEN** se vuelve a pulsar «Gramática»
- **THEN** «Gramática» deja de estar elegida y «Preposiciones» sigue elegida

#### Scenario: Orden del servidor
- **WHEN** `GET /api/tags` devuelve primero Vocabulario y después Artículos
- **THEN** el chip «Vocabulario» va antes que «Artículos»

### Requirement: Etiquetas a la vista
El selector SHALL mostrar las 6 primeras etiquetas y, además, las elegidas que no estén entre ellas, de modo que una
etiqueta elegida siempre se vea. Si hay más, SHALL ofrecer «Más etiquetas», que muestra todas; si no hay más de las que
ya se ven, MUST NOT ofrecerlo. Cuando el formulario se vacía tras guardar, SHALL volver a mostrar solo las primeras.

#### Scenario: Catálogo de 12 etiquetas
- **WHEN** se abre el formulario con las 12 etiquetas del catálogo
- **THEN** se ven 6 chips y «Más etiquetas»

#### Scenario: Ver todas
- **WHEN** se pulsa «Más etiquetas»
- **THEN** se ven los 12 chips y ya no se ofrece «Más etiquetas»

#### Scenario: Elegida fuera de las primeras
- **WHEN** se abre la edición de una entrada con Traducción literal, que `GET /api/tags` devuelve en el puesto 11
- **THEN** se ven las 6 primeras, «Traducción literal» elegida y «Más etiquetas»

### Requirement: Carga, error y vacío del selector
Mientras se piden las etiquetas, el selector SHALL mostrar su rótulo y chips de esqueleto. Si la petición falla, SHALL
mostrar «No se han podido cargar las etiquetas.» y «Reintentar», que las vuelve a pedir. Si el propietario no tiene
etiquetas, SHALL mostrar solo el chip «+ Nueva etiqueta». En los tres casos, el resto del formulario SHALL seguir
funcionando.

#### Scenario: Cargando
- **WHEN** `GET /api/tags` aún no ha respondido
- **THEN** se ven «Etiquetas» y chips de esqueleto, y se puede escribir en «Lo que dije»

#### Scenario: Error y reintento
- **WHEN** `GET /api/tags` responde `500` y después se pulsa «Reintentar» y responde `200`
- **THEN** primero se ve «No se han podido cargar las etiquetas.» y después los chips

#### Scenario: Sin etiquetas
- **WHEN** `GET /api/tags` responde una lista vacía
- **THEN** el selector muestra solo «+ Nueva etiqueta»

### Requirement: Orden actualizado tras guardar
Después de guardar o editar una entrada, la SPA SHALL volver a pedir las etiquetas, para que el formulario siguiente
las muestre en el nuevo orden de uso. Mientras se eligen etiquetas en un formulario abierto, MUST NOT volver a
pedirlas por otros motivos (por ejemplo, al volver a la pestaña), para que los chips no cambien de sitio.

#### Scenario: Tras guardar una entrada
- **WHEN** se guarda una entrada con Vocabulario y el servidor responde `201`
- **THEN** la SPA vuelve a pedir `GET /api/tags` y el formulario vacío muestra las etiquetas en el orden de la nueva
  respuesta

#### Scenario: Volver a la pestaña
- **WHEN** con el formulario abierto la ventana pierde el foco y lo recupera
- **THEN** no se vuelve a pedir `GET /api/tags`

### Requirement: Etiquetas neutras
Allí donde se muestren las etiquetas de una entrada, la SPA SHALL pintar cada una como un chip neutro con su nombre:
fondo gris claro, borde fino y texto gris oscuro, igual para todas, con un contraste de al menos 4,5:1. El `color` que
llega de la API MUST NOT cambiar cómo se ve el chip. El color de la interfaz SHALL quedar para lo que significa algo:
error, mejora, pendiente y el resaltado de la corrección.

#### Scenario: Chip de una etiqueta
- **WHEN** se muestra una entrada con Preposiciones (`ORANGE`) y Gramática (`INDIGO`)
- **THEN** los dos chips se ven iguales, neutros, cada uno con su nombre

#### Scenario: Color desconocido
- **WHEN** una etiqueta llega con un `color` que la SPA no conoce
- **THEN** su chip se ve igual que los demás, con su nombre

### Requirement: Crear una etiqueta desde el selector
El selector de los formularios de entrada SHALL mostrar el chip «+ Nueva etiqueta» detrás de los chips visibles y
antes de «Más etiquetas». Al pulsarlo, el chip SHALL dar paso, bajo los chips, a un campo «Busca o crea una etiqueta»
(máximo 30 caracteres) con un botón para cancelarlo, y a una lista con hasta 4 de mis etiquetas cuyo nombre contenga
lo escrito sin distinguir mayúsculas ni tildes, cada una marcada si ya está elegida; sin texto, la lista SHALL decir
«Escribe el nombre de la etiqueta.». Si lo escrito, sin espacios en los extremos y con los interiores reducidos a uno,
no coincide sin distinguir mayúsculas ni tildes con ninguna etiqueta, la lista SHALL terminar con «Crear «<nombre>»» resaltada.
Pulsar una etiqueta de la lista SHALL elegirla o quitarla y cerrar el campo. Pulsar «Crear «…»» o Intro SHALL enviar
`POST /api/tags` con `{ "name": "<nombre>" }`; con `201` o `200`, la etiqueta devuelta SHALL quedar elegida, como
último chip del selector, y el campo SHALL cerrarse. Intro con un nombre que coincide sin distinguir mayúsculas ni
tildes con una etiqueta SHALL elegir esa etiqueta, sin crear nada. La etiqueta creada SHALL quedar creada aunque después se
cancele la entrada. Crear una etiqueta MUST NOT cambiar el orden de los demás chips.

#### Scenario: Crear y elegir
- **WHEN** en «Nueva entrada» se pulsa «+ Nueva etiqueta», se escribe «Inglés de oficina» y se pulsa Intro, y
  `POST /api/tags` responde `201`
- **THEN** el cuerpo enviado es `{ "name": "Inglés de oficina" }`
- **AND** el chip «Inglés de oficina» aparece elegido al final de los chips y el campo se cierra

#### Scenario: Buscar una existente
- **WHEN** se escribe «colloc» en el campo
- **THEN** la lista muestra «Collocations» y «Crear «colloc»»

#### Scenario: Escribir el nombre de una existente
- **WHEN** se escribe «gramatica» y se pulsa Intro
- **THEN** no se envía ninguna petición, «Gramática» queda elegida y el campo se cierra
- **AND** la lista no ofrecía «Crear «gramatica»»

#### Scenario: Cancelar la entrada
- **WHEN** se crea «Inglés de oficina» desde el formulario y después se cierra la hoja sin guardar
- **THEN** «Inglés de oficina» aparece en la pantalla «Etiquetas»

#### Scenario: Recuperar una eliminada desde el formulario
- **WHEN** se escribe «modismos», que coincide con una etiqueta eliminada, se pulsa «Crear «modismos»» y
  `POST /api/tags` responde `200` con «Modismos»
- **THEN** el chip «Modismos» aparece elegido al final de los chips

#### Scenario: Error al crear desde el formulario
- **WHEN** `POST /api/tags` falla por la red o responde `500`
- **THEN** el campo sigue abierto con lo escrito y debajo se lee «No se ha podido crear la etiqueta.»
- **AND** ninguna etiqueta cambia de estado

#### Scenario: Nombre ocupado en el servidor
- **WHEN** `POST /api/tags` responde `409` con `code` `TAG_NAME_IN_USE`
- **THEN** queda elegida la etiqueta de `details.tagId` y el campo se cierra

### Requirement: Pantalla «Etiquetas»
La gestión de etiquetas SHALL estar en Ajustes, en `/ajustes/etiquetas`. Su cabecera SHALL mostrar el título
«Etiquetas», debajo el total de etiquetas («13 etiquetas», «1 etiqueta») y, a la derecha, el botón «Nueva» (en
escritorio, «Nueva etiqueta»). Debajo SHALL ir una lista densa con las etiquetas de `GET /api/tags` en el orden en que
llegan: cada fila, de 44 px de alto (40 px en escritorio), con el nombre y, a la derecha, solo el número de entradas en
cifras tabulares («0», «1», «23»), sin flecha ni lápiz. El nombre accesible de cada fila SHALL ser el nombre y sus
entradas («Gramática, 23 entradas», «Inglés de oficina, 1 entrada», «Ortografía, 0 entradas»). Tras la lista SHALL ir
la nota «El número es cuántas entradas tiene cada etiqueta. Toca una para renombrarla o eliminarla.» (en escritorio,
«Pulsa una…»). Cada fila SHALL abrir la hoja (móvil) o el diálogo (escritorio) de esa etiqueta. En el móvil, la
pantalla SHALL ser una subpantalla a pantalla completa, con el botón «Volver a Ajustes» («‹») a la izquierda del título,
sin navegación inferior y sin el botón flotante de añadir entrada. En escritorio SHALL verse con el menú lateral, con
el enlace «Ajustes» («‹ Ajustes») encima del título, y el contenido SHALL medir como mucho 640 px de ancho. «Volver a
Ajustes» y «‹ Ajustes» SHALL llevar a `/ajustes`, conservando a qué pantalla vuelve Ajustes.

#### Scenario: Lista por uso
- **WHEN** `GET /api/tags` devuelve Tiempos verbales con 31 entradas, Gramática con 23 y Ortografía con 0
- **THEN** se ven en ese orden, con «31», «23» y «0», y el total «3 etiquetas» bajo el título
- **AND** las filas se anuncian como «Tiempos verbales, 31 entradas», «Gramática, 23 entradas» y «Ortografía, 0
  entradas»

#### Scenario: Abrir una etiqueta
- **WHEN** se pulsa la fila «Artículos»
- **THEN** se abre la hoja «Etiqueta» con «Artículos» en el campo «Nombre»

#### Scenario: Volver a Ajustes en el móvil
- **WHEN** a 390 px, en `/ajustes/etiquetas`, se pulsa «Volver a Ajustes»
- **THEN** se abre la pantalla «Ajustes» en `/ajustes`

#### Scenario: Escritorio
- **WHEN** con 13 etiquetas se abre `/ajustes/etiquetas` a 1280 px
- **THEN** se ven el enlace «Ajustes» encima del título, «13 etiquetas» bajo él y el botón «Nueva etiqueta»
- **AND** la lista mide como mucho 640 px de ancho

#### Scenario: Subpantalla en el móvil
- **WHEN** se abre `/ajustes/etiquetas` a 390 px
- **THEN** no se ven la navegación inferior ni el botón flotante «Añadir»

### Requirement: Carga, error y vacío de la pantalla «Etiquetas»
Mientras se piden las etiquetas, la pantalla SHALL mostrar 6 filas de esqueleto del alto de las filas de la lista. Si
la petición falla, SHALL mostrar «No se han podido cargar tus etiquetas.» con «Reintentar», que las vuelve a pedir. Sin
etiquetas, SHALL mostrar «Aún no tienes etiquetas», «Crea una para clasificar tus entradas. También puedes crearlas al
añadir una entrada.» y el botón «Nueva etiqueta». Mientras no hay lista (cargando, error o sin etiquetas), la pantalla
MUST NOT mostrar «Nueva» en la cabecera, el total ni la nota al pie, y SHALL seguir ofreciendo «Volver a Ajustes».

#### Scenario: Cargando
- **WHEN** `GET /api/tags` aún no ha respondido
- **THEN** se ven 6 filas de esqueleto y «Volver a Ajustes», sin «Nueva» ni total

#### Scenario: Error y reintento
- **WHEN** `GET /api/tags` responde `500` y, tras pulsar «Reintentar», `200`
- **THEN** primero se ve «No se han podido cargar tus etiquetas.» y después la lista

#### Scenario: Sin etiquetas
- **WHEN** `GET /api/tags` responde una lista vacía
- **THEN** se ve «Aún no tienes etiquetas» con el botón «Nueva etiqueta», y no «Nueva» en la cabecera

### Requirement: Renombrar una etiqueta
La hoja «Etiqueta» SHALL mostrar el campo «Nombre» (máximo 30 caracteres) con la ayuda «Está en N entradas. El nuevo
nombre se verá en todas.» («Está en 1 entrada.» con una), el botón «Guardar» y el botón rojo «Eliminar etiqueta».
Mientras se escribe, si el nombre, sin espacios en los extremos y con los interiores reducidos a uno, coincide sin
distinguir mayúsculas ni tildes con otra etiqueta de `GET /api/tags`, SHALL mostrarse en rojo bajo el campo «Ya tienes una
etiqueta «X».»; si coincide con una de `GET /api/tags/deleted`, «Ya tuviste una etiqueta «X». Créala de nuevo para
recuperarla.». Con un error, o con el nombre vacío, «Guardar» MUST NOT enviar nada. Con exactamente el mismo texto, SHALL cerrar
sin enviar nada. Si no, SHALL enviar `PATCH /api/tags/{tagId}` con `{ "name": "<nombre>" }` y, con `200`, cerrar la
hoja; el nombre nuevo SHALL verse en la lista y en todas las entradas sin recargar. Un `409` `TAG_NAME_IN_USE` o
`TAG_NAME_DELETED` SHALL mostrar el mensaje correspondiente con `details.name`. Un `404` `TAG_NOT_FOUND` SHALL cerrar
la hoja, volver a pedir la lista y avisar «Esta etiqueta ya no existe.».

#### Scenario: Renombrar
- **WHEN** en la hoja de «Artículos» se escribe «Articles», se pulsa «Guardar» y el servidor responde `200`
- **THEN** el cuerpo enviado es `{ "name": "Articles" }`, la hoja se cierra y la lista muestra «Articles»

#### Scenario: Nombre en uso
- **WHEN** en la hoja de «Artículos» se escribe «gramatica»
- **THEN** bajo el campo se lee «Ya tienes una etiqueta «Gramática».» y «Guardar» no envía nada

#### Scenario: Corregir solo una tilde
- **WHEN** en la hoja de «Ingles de oficina» se escribe «Inglés de oficina» y se pulsa «Guardar»
- **THEN** no se muestra ningún error y se envía `PATCH /api/tags/{tagId}` con `{ "name": "Inglés de oficina" }`

#### Scenario: Nombre de una eliminada
- **WHEN** `GET /api/tags/deleted` incluye «Pronunciación» y en la hoja de «Artículos» se escribe «pronunciacion»
- **THEN** bajo el campo se lee «Ya tuviste una etiqueta «Pronunciación». Créala de nuevo para recuperarla.»

### Requirement: Crear o recuperar desde la pantalla «Etiquetas»
«Nueva» y «Nueva etiqueta» SHALL abrir la hoja «Nueva etiqueta», igual que la de renombrar pero vacía, con la ayuda
«Máximo 30 caracteres.», el botón «Crear» y sin «Eliminar etiqueta». Si el nombre coincide sin distinguir mayúsculas ni
tildes con otra etiqueta de `GET /api/tags`, SHALL mostrar «Ya tienes una etiqueta «X».» y «Crear» MUST NOT enviar nada. Si
coincide, con la misma comparación, con una de `GET /api/tags/deleted`, la ayuda SHALL pasar a «Recuperarás «X» con sus N entradas.» y el botón,
a «Recuperar». «Crear» o «Recuperar» SHALL enviar `POST /api/tags` y, con `201` o `200`, cerrar la hoja y mostrar la
etiqueta en la lista.

#### Scenario: Crear desde la pantalla
- **WHEN** se pulsa «Nueva», se escribe «Modismos» y se pulsa «Crear», y el servidor responde `201`
- **THEN** la hoja se cierra y la lista incluye «Modismos» con «Sin entradas»

#### Scenario: Recuperar
- **WHEN** `GET /api/tags/deleted` incluye «Modismos» con 5 entradas y en «Nueva etiqueta» se escribe «modismos»
- **THEN** se lee «Recuperarás «Modismos» con sus 5 entradas.» y el botón dice «Recuperar»
- **AND** al pulsarlo y responder `200`, la lista incluye «Modismos» con «5 entradas»

#### Scenario: Recuperar escribiendo sin tildes
- **WHEN** `GET /api/tags/deleted` incluye «Pronunciación» con 3 entradas y en «Nueva etiqueta» se escribe
  «pronunciacion»
- **THEN** se lee «Recuperarás «Pronunciación» con sus 3 entradas.» y el botón dice «Recuperar»

### Requirement: Eliminar una etiqueta
«Eliminar etiqueta» SHALL abrir la confirmación (hoja en móvil, diálogo en escritorio) «¿Eliminar «X»?» con «Está en
N entradas. Seguirá apareciendo en ellas, pero ya no podrás asignarla ni filtrar por ella.» o, sin entradas, «No está
en ninguna entrada. Dejará de aparecer en tus etiquetas.», el botón rojo «Eliminar etiqueta» y «Cancelar», que vuelve
a la hoja de la etiqueta. Confirmar SHALL enviar `DELETE /api/tags/{tagId}` y, con `204` (o `404`, porque ya no
existe), cerrar, quitarla de la lista y mostrar el aviso «Etiqueta «X» eliminada», sin «Deshacer». Si falla, la
etiqueta MUST seguir en la lista y SHALL aparecer el aviso de error «No se ha podido eliminar. La etiqueta sigue ahí.»
con «Reintentar», que vuelve a enviar la petición.

#### Scenario: Confirmar con entradas
- **WHEN** en la hoja de «Artículos», que está en 9 entradas, se pulsa «Eliminar etiqueta»
- **THEN** se lee «¿Eliminar «Artículos»?» y «Está en 9 entradas. Seguirá apareciendo en ellas, pero ya no podrás
  asignarla ni filtrar por ella.»

#### Scenario: Eliminada
- **WHEN** se confirma y el servidor responde `204`
- **THEN** «Artículos» desaparece de la lista y se ve «Etiqueta «Artículos» eliminada»

#### Scenario: Error al eliminar
- **WHEN** se confirma y el servidor responde `500`
- **THEN** «Artículos» sigue en la lista y se ve «No se ha podido eliminar. La etiqueta sigue ahí.» con «Reintentar»

### Requirement: Error al guardar una etiqueta
Si `POST /api/tags` o `PATCH /api/tags/{tagId}` fallan desde la hoja por la red o con un error que no es de nombre,
la hoja SHALL seguir abierta con lo escrito y mostrar en rojo bajo el campo «No se ha podido guardar la etiqueta.»,
sin cambiar nada de la lista.

#### Scenario: Sin conexión al renombrar
- **WHEN** se pulsa «Guardar» y la petición falla por la red
- **THEN** la hoja sigue abierta con el nombre escrito y se lee «No se ha podido guardar la etiqueta.»

### Requirement: Etiquetas eliminadas al editar una entrada
Al editar una entrada (formulario de edición, detalle o completar pendiente), las etiquetas de la entrada que no están
en `GET /api/tags` (eliminadas) SHALL aparecer como chips elegidos tras los visibles, igual que los demás. Se SHALL
poder quitar y, mientras el formulario siga abierto, volver a elegir; MUST NOT ofrecerse en la búsqueda de
«+ Nueva etiqueta» ni en otros formularios.

#### Scenario: Entrada con una eliminada
- **WHEN** se edita una entrada con Gramática y «Modismos», eliminada
- **THEN** «Gramática» y «Modismos» aparecen elegidas
- **AND** al quitar «Modismos» y guardar, `PATCH /api/entries/{id}` lleva `tagIds` solo con Gramática

#### Scenario: Quitar y volver a marcar una eliminada antes de guardar
- **WHEN** en esa entrada se quita «Modismos», se vuelve a elegir y se pulsa «Guardar cambios» sin otros cambios
- **THEN** el formulario se cierra sin enviar ninguna petición y la entrada conserva «Modismos»

#### Scenario: No se ofrece en una entrada nueva
- **WHEN** en «Nueva entrada» se escribe «modis» en el campo de «+ Nueva etiqueta»
- **THEN** la lista no muestra «Modismos» y ofrece «Crear «modis»»

### Requirement: Dirección antigua de «Etiquetas»
La ruta `/etiquetas` SHALL llevar a `/ajustes/etiquetas` sustituyendo la entrada del historial, de modo que los enlaces
y marcadores antiguos sigan funcionando y el botón atrás del navegador no vuelva a `/etiquetas`.

#### Scenario: Marcador antiguo
- **WHEN** con la sesión iniciada se abre `/etiquetas`
- **THEN** se ve la pantalla «Etiquetas» en `/ajustes/etiquetas`

#### Scenario: Sin sesión
- **WHEN** sin sesión se abre `/etiquetas`
- **THEN** se muestra la pantalla de acceso en `/acceso`

## Decisions

> Decision pointer: 8755a518 — "Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA" is recorded in `openspec/specs/entries/spec.md`; it also affects this domain.
