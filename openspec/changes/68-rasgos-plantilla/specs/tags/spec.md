## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Etiquetas con su color
**Reason**: El diseño aprobado en reinalx/mic-lessoner#127 pasa a etiquetas neutras. Los colores por etiqueta competían
con el amarillo de la corrección y con los colores que sí significan algo (error, mejora, pendiente).
**Migration**: La SPA deja de leer `color` para pintar las etiquetas (ver «Etiquetas neutras»). El campo sigue en la
API y en el backend; no hace falta migrar datos.
