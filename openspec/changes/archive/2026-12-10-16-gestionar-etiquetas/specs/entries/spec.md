## ADDED Requirements

### Requirement: Cambios de etiquetas a la vista
Tras renombrar, eliminar, crear o recuperar una etiqueta, la SPA SHALL volver a pedir las etiquetas y las consultas que
muestran entradas o etiquetas (listado, detalle, pendientes, clases y su resumen), para que el cambio se vea sin
recargar. Una etiqueta eliminada SHALL seguir viéndose igual que las demás en las entradas que la tienen (tarjetas,
tabla y detalle), MUST NOT ofrecerse en los filtros y, si estaba en el filtro activo, MUST quitarse de él.

#### Scenario: Renombrar y volver a «Registros»
- **WHEN** se renombra «Artículos» a «Articles» y se vuelve a «Registros»
- **THEN** las entradas que la tenían muestran el chip «Articles»

#### Scenario: Eliminar una etiqueta del filtro activo
- **WHEN** con el filtro «Etiquetas · Artículos» activo se elimina «Artículos» y se vuelve a «Registros»
- **THEN** el filtro por «Artículos» ya no está activo y «Artículos» no aparece entre las opciones del filtro

#### Scenario: La entrada la conserva
- **WHEN** se elimina «Artículos» y se abre el detalle de una entrada que la tenía
- **THEN** el detalle sigue mostrando el chip «Artículos»
