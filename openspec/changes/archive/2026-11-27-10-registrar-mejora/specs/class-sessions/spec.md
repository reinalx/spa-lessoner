## ADDED Requirements

### Requirement: Tipo en el formulario fijo de la clase en curso
En escritorio, el formulario fijo «Nueva entrada» de la clase en curso SHALL llevar el selector «Error | Mejora» junto
a su título, con «Error» marcado por defecto, y a la derecha de la cabecera SHALL seguir el aviso «Se guarda en esta
clase» o «Guardada. Ya puedes apuntar la siguiente.». Con «Mejora», SHALL mostrar «Era correcta, pero se puede decir de
forma más natural.» bajo la cabecera y el segundo campo SHALL llamarse «Cómo sonaría más natural». SHALL enviar el tipo
al guardar y, tras guardar, SHALL volver a «Error».

#### Scenario: Apuntar una mejora en clase
- **WHEN** en la clase en curso en escritorio se elige «Mejora», se escriben las dos frases y se pulsa Intro
- **THEN** se envía `type` `IMPROVEMENT`, la entrada aparece en la tabla como «Mejora» y el formulario vuelve a «Error»

#### Scenario: Error por defecto en clase
- **WHEN** se abre la clase en curso en escritorio
- **THEN** el formulario fijo muestra «Nueva entrada» y, a su lado, el selector con «Error» marcado

### Requirement: Contadores al cambiar el tipo
Los contadores «N errores · N mejoras» de una clase (pantalla de la clase en curso, indicador y resumen) SHALL reflejar
el tipo de sus entradas: al registrar una mejora sube «mejoras», y al cambiar el tipo de una entrada, un contador baja y
el otro sube sin esperar a que se vuelva a pedir la clase.

#### Scenario: Cambiar un error a mejora en la clase en curso
- **WHEN** la clase en curso tiene «4 errores · 1 mejora» y se cambia uno de los errores a «Mejora»
- **THEN** los contadores pasan a «3 errores · 2 mejoras»
