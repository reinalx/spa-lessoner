## ADDED Requirements

### Requirement: Volver al resultado del repaso desde el detalle
Cuando el detalle de una entrada se abre desde el resultado de un repaso, cerrarlo (✕, `Esc`, deslizando la hoja o tocando
el velo) o volver atrás SHALL volver a ese resultado, con los grupos que estaban desplegados. Pasar a la entrada anterior o
siguiente MUST NOT cambiar a dónde se vuelve. Abierto desde cualquier otro sitio, cerrarlo SHALL seguir dejando
«Registros». Eliminar la entrada desde el detalle SHALL seguir dejando «Registros», con «Entrada eliminada · Deshacer».

#### Scenario: Cerrar y volver al resultado
- **WHEN** desde el resultado, con «Falladas» desplegado, se abre una pregunta y se cierra el detalle con ✕
- **THEN** se ve el resultado con «Falladas» desplegado y la URL es `/tests/repaso/<id>/resultado`

#### Scenario: Tras pasar a otra entrada
- **WHEN** se abre una entrada desde el resultado, se pasa a la siguiente y se pulsa `Esc`
- **THEN** se vuelve al resultado

#### Scenario: Abierto desde Registros
- **WHEN** se abre una entrada desde «Registros» y se cierra
- **THEN** la URL queda en `/`
