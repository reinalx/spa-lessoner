# tags Specification

## Purpose
Clasificar entradas con etiquetas desde la SPA de Lessoner: elegirlas con un toque en los formularios, con las más
usadas primero, y reconocer cada etiqueta por su color allí donde aparezca.

## Requirements

### Requirement: Selector de etiquetas
Los formularios de entrada SHALL ofrecer «Etiquetas» con las etiquetas del propietario como chips que se eligen y se
quitan con un toque, en el orden en que las devuelve `GET /api/tags` (las más usadas primero). Se SHALL poder elegir
varias. Un chip elegido SHALL mostrar el color de su etiqueta y una marca, y exponer `aria-pressed="true"`; uno sin
elegir, `aria-pressed="false"`. Elegir o quitar una etiqueta MUST NOT cambiar el orden de los chips.

#### Scenario: Elegir dos etiquetas
- **WHEN** en el formulario se pulsan «Preposiciones» y «Gramática»
- **THEN** los dos chips quedan elegidos, con su color y la marca, y los demás no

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
etiquetas, SHALL mostrar «Aún no tienes etiquetas.». En los tres casos, el resto del formulario SHALL seguir
funcionando.

#### Scenario: Cargando
- **WHEN** `GET /api/tags` aún no ha respondido
- **THEN** se ven «Etiquetas» y chips de esqueleto, y se puede escribir en «Lo que dije»

#### Scenario: Error y reintento
- **WHEN** `GET /api/tags` responde `500` y después se pulsa «Reintentar» y responde `200`
- **THEN** primero se ve «No se han podido cargar las etiquetas.» y después los chips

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

### Requirement: Etiquetas con su color
Allí donde se muestren las etiquetas de una entrada, la SPA SHALL pintar cada una como un chip con su nombre y el par
de fondo y texto que corresponde a su `color`. Cada uno de los 12 colores de la paleta SHALL tener un par distinto
con un contraste de al menos 4,5:1. Los 8 primeros SHALL ser los del sistema visual: `INDIGO` `#e0e7ff`/`#3730a3`,
`GREEN` `#dcfce7`/`#166534`, `ORANGE` `#ffedd5`/`#9a3412`, `PINK` `#fce7f3`/`#9d174d`, `SKY` `#e0f2fe`/`#075985`,
`PURPLE` `#f3e8ff`/`#6b21a8`, `YELLOW` `#fef9c3`/`#854d0e` y `TEAL` `#ccfbf1`/`#115e59`. Si llega un `color` que la SPA
no conoce, SHALL pintar el chip con un par neutro, sin fallar.

#### Scenario: Chip de una etiqueta
- **WHEN** se muestra una entrada con Preposiciones (`ORANGE`)
- **THEN** su chip dice «Preposiciones», con fondo `#ffedd5` y texto `#9a3412`

#### Scenario: Contraste de la paleta
- **WHEN** se comprueban los 12 pares de la paleta
- **THEN** todos tienen un contraste de al menos 4,5:1 y no hay dos iguales

#### Scenario: Color desconocido
- **WHEN** una etiqueta llega con un `color` que no está en la paleta de la SPA
- **THEN** su chip se ve con el par neutro y con su nombre

## Decisions

> Decision pointer: 8755a518 — "Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA" is recorded in `openspec/specs/entries/spec.md`; it also affects this domain.
