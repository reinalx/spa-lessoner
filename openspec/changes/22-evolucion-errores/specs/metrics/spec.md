## ADDED Requirements

### Requirement: Sección de evolución en Métricas
La pantalla de Métricas SHALL mostrar, debajo del resumen del periodo, la sección «Evolución» con una línea de contexto
y una gráfica del periodo elegido arriba dentro de su historia. La sección SHALL seguir el periodo elegido arriba, sin
selector de tiempo propio:
- «Semana» → por semanas (de lunes a domingo);
- «Mes», «3 meses» y «Año» → por meses;
- fechas propias → por semanas si el rango dura 31 días o menos, y por meses si dura más.

La gráfica SHALL mostrar como mucho 12 periodos, desde el primero con actividad, y la línea de contexto SHALL decirlo:
«Por semanas · las últimas 12», «Por semanas · desde el 2 nov», «Por meses · los últimos 12» o «Por meses · desde
abril» (con el año si no es el actual). Si no hay ningún periodo con actividad, la sección no SHALL mostrarse.

#### Scenario: Semana elegida
- **WHEN** el usuario elige «Semana» el 10 de diciembre de 2026 y tiene actividad desde hace meses
- **THEN** la sección pide la evolución por semanas y muestra «Por semanas · las últimas 12»

#### Scenario: Mes elegido
- **WHEN** el usuario entra en Métricas («Mes») y su primer registro es de abril
- **THEN** la sección muestra la gráfica por meses con «Por meses · desde abril»

#### Scenario: Fechas propias cortas y largas
- **WHEN** el usuario elige del 1 al 31 de marzo
- **THEN** la gráfica va por semanas
- **AND** si elige del 1 de marzo al 1 de abril (32 días), va por meses

#### Scenario: Sin nada apuntado
- **WHEN** el usuario no tiene ningún registro ni ninguna clase
- **THEN** se ve el estado vacío de Métricas y no se ve la sección «Evolución»

### Requirement: Gráfica con dos medidas
La gráfica SHALL tener dos pestañas: «Media por clase» (elegida al entrar) y «Errores y mejoras». «Media por clase»
SHALL dibujar la media de cada periodo como una línea con puntos y la media de cada bloque de la tendencia en
discontinua sobre sus periodos. «Errores y mejoras» SHALL dibujar barras de errores y de mejoras por periodo. En las dos:
- un periodo sin clases ni registros SHALL verse como un hueco marcado «Sin clases», distinto de un periodo con cero
  errores (punto en cero); la línea de la media se corta en él;
- un periodo con registros y sin clases terminadas SHALL tener barras y no punto de media;
- el periodo en curso SHALL verse con punto hueco o barras rayadas;
- los periodos del periodo elegido SHALL marcarse con una banda con su nombre («Esta semana», «Este mes», «Últimos 3
  meses», «Este año» o las fechas propias).

La gráfica SHALL tener una descripción accesible que resuma la evolución y nombre los periodos sin clases.

#### Scenario: Cambiar de medida
- **WHEN** el usuario toca «Errores y mejoras»
- **THEN** la pestaña queda seleccionada y la gráfica pasa a barras de errores y mejoras

#### Scenario: Periodo sin clases frente a cero errores
- **WHEN** en la serie hay una semana sin clases ni registros y otra con una clase terminada sin errores
- **THEN** la primera se ve como hueco «Sin clases» con la línea cortada y la segunda como un punto en cero

#### Scenario: Periodo en curso
- **WHEN** la serie acaba en la semana de hoy
- **THEN** su punto es hueco y sus barras son rayadas

### Requirement: Línea de tendencia
Debajo de la gráfica SHALL verse la tendencia con el veredicto que da el servidor, con flecha y palabra, no solo color:
«↓ A mejor», «↑ A repasar» o «= Igual», seguido de «Tendencia de 4 semanas» (o «de 3 meses»), la media del bloque
reciente y la comparación con el anterior: por ejemplo «Tendencia de 3 meses: 4,3 errores por clase, 1,5 menos que los
3 anteriores (5,8).». Con «= Igual» la comparación SHALL decir «casi lo mismo que las 4 anteriores (…)». Si no hay
veredicto, SHALL verse «Aún faltan clases para ver tu evolución» con el porqué: que la tendencia compara 4 semanas (o 3
meses) con las anteriores y aún no hay tantas (o cuándo empezó), o en qué bloque no se terminó ninguna clase.

#### Scenario: A mejor
- **WHEN** la tendencia es `BETTER` con 4,3 en los últimos 3 meses y 5,8 en los 3 anteriores
- **THEN** se ve «↓ A mejor» y «Tendencia de 3 meses: 4,3 errores por clase, 1,5 menos que los 3 anteriores (5,8).»

#### Scenario: Igual
- **WHEN** la tendencia es `SAME` con 4,6 frente a 5,0 por semanas
- **THEN** se ve «= Igual» y «Tendencia de 4 semanas: 4,6 errores por clase, casi lo mismo que las 4 anteriores (5,0).»

#### Scenario: Pocos datos
- **WHEN** el usuario empezó en noviembre, mira por meses en diciembre y la tendencia no tiene veredicto
- **THEN** se ve la gráfica desde noviembre y, en lugar de la tendencia, «Aún faltan clases para ver tu evolución» y
  «La tendencia compara tus últimos 3 meses con los 3 anteriores, y empezaste en noviembre.»

### Requirement: Cifras de un periodo
Al tocar un periodo de la gráfica (o arrastrar el dedo por ella) SHALL marcarse con una línea guía y verse sus cifras en
lugar de la línea de tendencia: su nombre («Semana del 9 nov», «Esta semana», «Octubre»), «En curso» si lo está, sus
fechas (hasta hoy si está en curso) y sus clases («2 clases», «1 clase terminada» si está en curso, «sin clases»), la
media por clase («—» sin clases terminadas), los errores y las mejoras. Si tiene media y hay un periodo anterior con
clases en la gráfica, SHALL verse la comparación con él con el veredicto del servidor («↓ A mejor · 0,8 menos por clase
que la semana anterior (5,0).», «… que la semana del 9 nov …», «… que en octubre …»; con «= Igual», «Casi lo mismo por
clase que …»). Si tiene registros, SHALL verse el botón «Ver los N registros» («Ver el registro» con uno). Un periodo
sin clases ni registros SHALL mostrar solo «Esa semana no hubo clases ni apuntaste nada.» (o «Ese mes…»), sin cifras ni
botón. Las cifras se cierran con la X o tocando otra vez el mismo periodo, y al tocar otro pasan a ese.

En escritorio, la tendencia y las cifras del periodo elegido SHALL verse en una columna junto a la gráfica, con la pista
«Haz clic en una semana de la gráfica para ver sus cifras.» (o «en un mes») mientras no hay ninguno elegido.

#### Scenario: Periodo pasado
- **WHEN** el usuario toca la semana del 16 de noviembre, con 2 clases, 8 errores y 3 mejoras, y la anterior tuvo media
  5,0
- **THEN** ve «Semana del 16 nov», «16–22 nov · 2 clases», «4,0» por clase, 8 errores, 3 mejoras, la comparación con
  «la semana anterior» y «Ver los 11 registros»

#### Scenario: Periodo en curso
- **WHEN** el usuario toca la semana de hoy, 10 de diciembre, con una clase terminada
- **THEN** ve «Esta semana», «En curso» y «7–10 dic · 1 clase terminada»

#### Scenario: Periodo sin clases
- **WHEN** el usuario toca un hueco «Sin clases»
- **THEN** ve solo «Esa semana no hubo clases ni apuntaste nada.», sin cifras ni botón

#### Scenario: Cerrar las cifras
- **WHEN** el usuario toca la X o vuelve a tocar el mismo periodo
- **THEN** vuelve a verse la línea de tendencia

### Requirement: Abrir los registros de un periodo
«Ver los N registros» SHALL abrir Registros con un único filtro: el periodo de fechas propio del periodo tocado (del
primer día al último, o hasta hoy si está en curso). Cualquier otro filtro o búsqueda que hubiera en Registros SHALL
quitarse, para que se vean esos N registros.

#### Scenario: Ver los registros de una semana
- **WHEN** el usuario toca «Ver los 11 registros» de la semana del 16 de noviembre de 2026
- **THEN** se abre Registros con el periodo del 16 al 22 de noviembre como único filtro

#### Scenario: Ver los registros del mes en curso
- **WHEN** el usuario toca «Ver los 20 registros» de diciembre el 10 de diciembre
- **THEN** se abre Registros con el periodo del 1 al 10 de diciembre

### Requirement: Carga y error de la sección
La sección SHALL cargarse aparte del resumen: mientras carga, SHALL verse un esqueleto con la forma de la tarjeta; si
falla, SHALL verse «No se ha podido cargar tu evolución.» con «Reintentar», sin afectar al resumen. Al cambiar de periodo
arriba SHALL mantenerse la gráfica anterior hasta que llegue la nueva, sin volver al esqueleto.

#### Scenario: Error solo en la evolución
- **WHEN** el resumen carga y la evolución falla
- **THEN** se ve el resumen y, en la sección, «No se ha podido cargar tu evolución.» con «Reintentar»
- **AND** al tocar «Reintentar» se vuelve a pedir solo la evolución

#### Scenario: Cargando
- **WHEN** la evolución aún no ha llegado
- **THEN** la sección muestra el esqueleto con el título «Evolución»
