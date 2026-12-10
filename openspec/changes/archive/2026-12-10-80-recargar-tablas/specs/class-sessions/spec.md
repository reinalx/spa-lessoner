## ADDED Requirements

### Requirement: Recargar las clases
En «Clases», la SPA SHALL permitir volver a pedir el listado de clases sin recargar la página.

- **Escritorio (desde 900 px).** SHALL haber un botón de icono redondo de 40 px, «Recargar», a la derecha del título de la cabecera.
- **Por debajo de 900 px.** Tirar hacia abajo desde arriba del todo, más de 64 px, y soltar SHALL recargar.

Mientras recarga, el listado SHALL quedarse como está, sin esqueletos, y el icono SHALL girar al menos 500 ms (salvo con movimiento reducido).

#### Scenario: Recargar «Clases» en escritorio
- **WHEN** en «Clases» de escritorio se pulsa «Recargar»
- **THEN** se vuelve a pedir el listado de clases, sin esqueletos mientras llega

#### Scenario: Tirar hacia abajo en «Clases»
- **WHEN** a 390 px, con «Clases» arriba del todo, se arrastra el dedo 160 px hacia abajo y se suelta
- **THEN** se vuelve a pedir el listado de clases
