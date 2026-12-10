## ADDED Requirements

### Requirement: Recargar el listado
En «Registros» y «Pendientes», la SPA SHALL permitir volver a pedir el listado sin recargar la página.

- **Escritorio (desde 900 px).** SHALL haber un botón de icono redondo de 40 px con el nombre accesible «Recargar»:
  - en «Registros», al final de la barra de filtros, a la derecha;
  - en «Pendientes», a la derecha del título.
- **Por debajo de 900 px.** No SHALL haber botón: tirar hacia abajo desde arriba del todo de la lista, más de 64 px, y soltar SHALL recargar. Si se suelta antes, la lista SHALL volver a su sitio sin recargar. El gesto MUST NOT activar la recarga nativa del navegador.

Mientras recarga:
- el listado SHALL quedarse como está, sin esqueletos;
- se SHALL conservar los filtros, la búsqueda y las páginas ya cargadas;
- el icono SHALL girar durante al menos 500 ms;
- el botón SHALL tener `aria-busy="true"` y el tooltip «Recargando…».

Con movimiento reducido, el icono MUST NOT girar.

#### Scenario: Recargar «Registros» en escritorio
- **WHEN** en «Registros» con el filtro «Mejora» activo se pulsa «Recargar»
- **THEN** se vuelve a pedir el listado con el filtro «Mejora»
- **AND** las filas siguen a la vista y no aparecen esqueletos
- **AND** cuando llega la respuesta se ven las entradas nuevas

#### Scenario: Icono girando
- **WHEN** se pulsa «Recargar» y la respuesta tarda 2 s
- **THEN** el botón tiene `aria-busy="true"` hasta que llega

#### Scenario: Tirar hacia abajo en el móvil
- **WHEN** a 390 px, con «Registros» arriba del todo, se arrastra el dedo 160 px hacia abajo y se suelta
- **THEN** se vuelve a pedir el listado

#### Scenario: Soltar antes de tiempo
- **WHEN** a 390 px se arrastra el dedo 40 px hacia abajo y se suelta
- **THEN** no se vuelve a pedir el listado

#### Scenario: Con la lista desplazada
- **WHEN** a 390 px, con la lista desplazada hacia abajo, se arrastra el dedo hacia abajo
- **THEN** la lista se desplaza hacia arriba como siempre y no se recarga

#### Scenario: Recargar «Pendientes»
- **WHEN** en «Pendientes» de escritorio se pulsa «Recargar»
- **THEN** se vuelven a pedir las entradas pendientes
