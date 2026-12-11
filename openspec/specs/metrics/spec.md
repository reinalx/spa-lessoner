# metrics Specification

## Purpose
Que el estudiante vea en la sección Métricas si está mejorando: los indicadores clave de un periodo comparados con el
periodo anterior, en el móvil y en el escritorio.

## Requirements

### Requirement: Elegir el periodo con atajos
La pantalla Métricas SHALL ofrecer un selector de periodo con los atajos «Semana», «Mes», «3 meses» y «Año», y SHALL
mostrar «Mes» al entrar. Bajo el selector SHALL mostrar la línea «<periodo> frente a <comparación>». Cada atajo SHALL
calcularse con la fecha de hoy y la zona horaria del dispositivo, y compararse con los mismos días del tramo anterior:
- Semana: del lunes de esta semana a hoy, frente a los mismos días de la semana anterior;
- Mes: del día 1 a hoy, frente a los mismos días del mes anterior; si el mes anterior no tiene ese día, hasta su último
  día;
- 3 meses: del mismo día de hace tres meses a hoy, frente a los tres meses anteriores, hasta el día antes del periodo;
- Año: del 1 de enero a hoy, frente al mismo tramo del año anterior (el 29 de febrero, hasta el 28).

#### Scenario: Al entrar sale «Mes»
- **WHEN** el usuario abre Métricas el 10 de diciembre de 2026
- **THEN** «Mes» está marcado y la línea dice «1–10 dic frente a 1–10 nov»

#### Scenario: Semana
- **WHEN** elige «Semana» el jueves 10 de diciembre de 2026
- **THEN** la línea dice «7–10 dic frente a 30 nov – 3 dic»

#### Scenario: 3 meses
- **WHEN** elige «3 meses» el 10 de diciembre de 2026
- **THEN** la línea dice «10 sep – 10 dic frente a 10 jun – 9 sep»

#### Scenario: Año
- **WHEN** elige «Año» el 10 de diciembre de 2026
- **THEN** la línea dice «1 ene – 10 dic frente a 1 ene – 10 dic 2025»

#### Scenario: Mes a final de mes
- **WHEN** elige «Mes» el 31 de marzo de 2027
- **THEN** la comparación es del 1 al 28 de febrero de 2027

### Requirement: Elegir fechas propias
La línea de fechas SHALL abrir, con «Cambiar» en móvil y con el botón «Elegir fechas» en escritorio, una hoja inferior
(móvil) o un diálogo (escritorio) titulado «Elegir fechas». SHALL tener un grupo «Periodo» con «Desde» y «Hasta» y un
grupo «Comparar con» con «Desde» y «Hasta», sin permitir días posteriores a hoy, y abrirse con las fechas que se están
viendo. Mientras el usuario no toque la comparación, SHALL rellenarla sola con los mismos días justo anteriores al
periodo y explicarlo («Automática: los 10 días anteriores (21 nov – 30 nov).»). Si la cambia, SHALL decir «Fechas
elegidas por ti.» y ofrecer «Usar la automática». SHALL mostrar la duración en días de los dos tramos con dos barras y,
si no coinciden, el aviso «Los tramos no duran lo mismo. Verás la media y la proporción comparadas, pero no si el total
de errores va a mejor o a peor.». «Ver métricas» SHALL aplicar las fechas y cerrar; cerrar sin aplicar no SHALL
cambiar nada. Con un rango propio aplicado, ningún atajo SHALL quedar marcado y la línea SHALL mostrar el rango
elegido; elegir un atajo SHALL volver a sus fechas.

#### Scenario: Comparación automática
- **WHEN** el usuario elige como periodo del 1 al 10 de diciembre sin tocar la comparación
- **THEN** la comparación es del 21 al 30 de noviembre y se lee «Automática: los 10 días anteriores (21 nov – 30 nov).»

#### Scenario: Comparación elegida de otra duración
- **WHEN** el usuario cambia la comparación al 1–30 de noviembre con el periodo del 1 al 10 de diciembre
- **THEN** se lee «Fechas elegidas por ti.», las barras dicen «10 días» y «30 días» y aparece el aviso de que los tramos
  no duran lo mismo

#### Scenario: Volver a la automática
- **WHEN** el usuario pulsa «Usar la automática»
- **THEN** la comparación vuelve a los mismos días justo anteriores al periodo

#### Scenario: Fechas al revés
- **WHEN** «Desde» del periodo es posterior a «Hasta»
- **THEN** el campo se marca en naranja, se lee «“Desde” tiene que ser anterior a “Hasta”.» y «Ver métricas» está
  desactivado
- **AND** lo mismo ocurre si la comparación está al revés

#### Scenario: Aplicar un rango propio
- **WHEN** el usuario pulsa «Ver métricas» con un periodo propio
- **THEN** la hoja se cierra, ningún atajo está marcado, la línea muestra el rango elegido y los indicadores se cargan
  para esas fechas

### Requirement: Media de errores por clase como indicador principal
La pantalla SHALL mostrar la media de errores por clase del periodo en una tarjeta destacada con el título «Errores por
clase», el valor con un decimal y coma decimal, y, si hay comparación, un veredicto con flecha y palabra («↓ A mejor»,
«↑ A repasar», «= Igual»), una frase («1,5 menos por clase que en 1–10 nov.», «Igual que en 1–10 nov.») y una barra con
las marcas «antes» y «ahora». Si el periodo no tiene clases terminadas, SHALL mostrar «Sin clases» en lugar del valor y
«Aún no has terminado ninguna clase en este periodo.». Si el periodo de comparación no tiene media, SHALL omitir
veredicto y barra.

#### Scenario: Media que baja
- **WHEN** la media es 3,5 frente a 5,0 en 1–10 nov
- **THEN** se ve «3,5», «↓ A mejor» y «1,5 menos por clase que en 1–10 nov.», y la barra marca «antes 5,0» y
  «ahora 3,5»

#### Scenario: Sin clases terminadas
- **WHEN** el periodo tiene errores pero ninguna clase terminada
- **THEN** la tarjeta dice «Sin clases» y «Aún no has terminado ninguna clase en este periodo.», sin veredicto

### Requirement: Proporción y totales
La pantalla SHALL mostrar la tarjeta «Errores frente a mejoras» con la proporción («2,3 errores por cada mejora · antes
6,7»), su veredicto si hay comparación y una barra con los errores y las mejoras del periodo; sin mejoras, la proporción
SHALL verse como «—». SHALL mostrar tres tarjetas, «Errores», «Mejoras» y «Clases», con el valor del periodo, «antes N»
y una etiqueta de diferencia: en errores, «↓ 6 · mejor», «↑ 6 · a repasar» o «= igual»; en mejoras y clases, «↑ 3 · más»,
«↓ 1 · menos» o «= igual», sin juzgar. Si los tramos no duran lo mismo, la etiqueta de errores SHALL usar «más» /
«menos» sin juzgar. El veredicto SHALL llevar siempre flecha o signo y palabra, no solo color.

#### Scenario: Totales con comparación
- **WHEN** hay 14 errores, 6 mejoras y 4 clases frente a 20, 3 y 4
- **THEN** las tarjetas muestran «14 · antes 20 · ↓ 6 · mejor», «6 · antes 3 · ↑ 3 · más» y «4 · antes 4 · = igual»

#### Scenario: Errores con tramos distintos
- **WHEN** la comparación dura distinto que el periodo y los errores bajan de 20 a 14
- **THEN** la etiqueta de errores dice «↓ 6 · menos», con el tono neutro

### Requirement: Sin datos de comparación
Si el periodo de comparación no tiene datos, la pantalla SHALL mostrar los indicadores del periodo sin veredictos ni
diferencias: la media con «Sin datos de <comparación> para comparar.», sin barra «antes / ahora», la proporción sin
«antes» y las tres tarjetas con «sin comparar».

#### Scenario: Año sin datos del año anterior
- **WHEN** el usuario elige «Año» y no apuntó nada en 2025
- **THEN** ninguna tarjeta muestra veredicto ni diferencia y las de totales dicen «sin comparar»

### Requirement: Clase en curso
Mientras haya una clase en curso, la pantalla SHALL mostrar en móvil, sobre el selector, el aviso «Clase en curso ·
<tiempo>» con «Entra en la media cuando la termines» y el enlace «Ver clase», en lugar de la banda general de clase en
curso. En escritorio SHALL seguir el indicador del menú lateral. Los errores de esa clase SHALL contar ya en los totales
y no en la media ni en el número de clases (lo calcula el servidor).

#### Scenario: Aviso en móvil
- **WHEN** hay una clase en curso y el usuario abre Métricas en el móvil
- **THEN** ve el aviso «Clase en curso · 00:42» con «Entra en la media cuando la termines» y «Ver clase», que lleva a la
  clase

### Requirement: Carga, vacío y error
Mientras no haya datos, la pantalla SHALL mostrar un esqueleto con la forma de las tarjetas. Al cambiar de periodo
SHALL mantener los valores anteriores hasta que lleguen los nuevos. Si el periodo no tiene entradas ni clases
terminadas, SHALL mostrar «Nada apuntado en este periodo», «Prueba con otro periodo, o apunta tu próximo error en
clase.» y el botón «Registrar un error», que abre el registro de una entrada. Si falla la carga, SHALL mostrar «No se
han podido cargar las métricas.» con «Reintentar». Al guardar, editar o eliminar una entrada, los indicadores SHALL
actualizarse.

#### Scenario: Periodo vacío
- **WHEN** el periodo no tiene entradas ni clases terminadas
- **THEN** se ve «Nada apuntado en este periodo» y «Registrar un error» abre la hoja de nueva entrada

#### Scenario: Error y reintento
- **WHEN** la petición del resumen falla y el usuario pulsa «Reintentar»
- **THEN** se vuelve a pedir y, si responde, se ven los indicadores

#### Scenario: Entrada nueva
- **WHEN** el usuario registra un error desde Métricas
- **THEN** el resumen se vuelve a pedir y el total de errores sube

### Requirement: Diseño adaptable y movimiento
La pantalla SHALL seguir las mesas `H65-Metricas-movil` (390 px) y `H65-Metricas-escritorio` (1280 px): en escritorio,
la tarjeta de la media y la columna de proporción y totales a partes iguales y a la misma altura. Al elegir un atajo, la
pastilla del selector SHALL deslizarse y el color del texto cambiar con un recorte, sin parpadeos. Las tarjetas SHALL
entrar una sola vez (300 ms) y las barras moverse al cambiar de periodo; con movimiento reducido, solo fundidos. Cada
control SHALL ser accesible: selector como `radiogroup` con flechas del teclado, objetivos de 44 px y foco visible.

#### Scenario: Selector con teclado
- **WHEN** el foco está en el selector y el usuario pulsa la flecha derecha
- **THEN** se marca el atajo siguiente y se cargan sus indicadores

### Requirement: RenderMetricsEvolutionChartsWithCustomSvgComponentsInsteadOfAThirdpartyChartingLibrary

The system SHALL render metrics evolution charts using custom SVG components backed by pure geometry functions, with no third-party charting library dependency.

> Decision recorded: bc1f821b
> Date: 2026-12-11

#### Scenario: The decision requirement is enforced

- **GIVEN** approved decision `bc1f821b`
- **WHEN** the affected behavior is evaluated
- **THEN** The system SHALL render metrics evolution charts using custom SVG components backed by pure geometry functions, with no third-party charting library dependency.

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

### Requirement: Sección «Por tipo de error»
Métricas SHALL mostrar, debajo de «Evolución», la sección «Por tipo de error» con la misma cabecera que las demás: el
título y la línea «Errores por etiqueta · <periodo> frente a <periodo de comparación>» (sin «frente a …» cuando no hay
periodo anterior para comparar). La sección SHALL seguir el periodo elegido arriba y comparar con el mismo periodo de
comparación que el resumen, también cuando se han elegido fechas propias. Se ve en los mismos casos que «Evolución»:
sin nada apuntado, Métricas solo muestra su estado vacío.

#### Scenario: Cabecera con comparación
- **WHEN** el periodo es «Mes» el 10 de diciembre
- **THEN** la sección dice «Por tipo de error» y «Errores por etiqueta · 1–10 dic frente a 1–10 nov»

#### Scenario: Sigue el periodo de arriba
- **WHEN** se cambia el periodo a «Semana»
- **THEN** la sección pide y muestra los errores por etiqueta de esta semana frente a la anterior

#### Scenario: Sin nada apuntado
- **WHEN** el usuario no tiene nada apuntado
- **THEN** se ve el estado vacío de Métricas y no se ve la sección «Por tipo de error»

### Requirement: Dónde más fallo
La sección SHALL mostrar, en una tarjeta oscura con el título «Dónde más fallo», las etiquetas en las que más falla en
el periodo (como mucho 3, nunca «Sin etiqueta»), cada una con su puesto (el primero sobre amarillo), su nombre y su
número de errores («5 errores», «1 error»). Con menos de 3 etiquetas con errores, muestra las que haya.

#### Scenario: Las tres primeras
- **WHEN** las etiquetas con más errores son «Tiempos verbales» (5), «Gramática» (3) y «Preposiciones» (3)
- **THEN** la tarjeta muestra 1 «Tiempos verbales» 5 errores, 2 «Gramática» 3 errores y 3 «Preposiciones» 3 errores

#### Scenario: Sin etiqueta no se destaca
- **WHEN** «Sin etiqueta» tiene más errores que cualquier etiqueta
- **THEN** no aparece en «Dónde más fallo»

### Requirement: Lo que he mejorado
Con periodo anterior para comparar, la sección SHALL mostrar la tarjeta «Lo que he mejorado» con las etiquetas que
devuelve el servidor como mejoradas (como mucho 3), cada una con su nombre, «N errores menos» («1 error menos») o «Ya
no la fallas» si ahora tiene 0, y «antes → ahora» («9 → 3»). Si ninguna ha mejorado, SHALL decir «Ninguna etiqueta ha
bajado frente a <periodo de comparación>.».

#### Scenario: Mejoras
- **WHEN** «Preposiciones» pasa de 9 a 3 y «Collocations» de 3 a 0
- **THEN** se ve «Preposiciones», «6 errores menos», «9 → 3», y «Collocations», «Ya no la fallas», «3 → 0»

#### Scenario: Ninguna mejora
- **WHEN** ninguna etiqueta ha mejorado frente a 1–10 nov
- **THEN** la tarjeta dice «Ninguna etiqueta ha bajado frente a 1–10 nov.»

### Requirement: Ranking de etiquetas
La sección SHALL mostrar la tarjeta «Todas las etiquetas» con la línea de ayuda «Toca una para ver sus registros.» («Haz
clic en una para ver sus registros.» en escritorio) y una fila por etiqueta en el orden del servidor, con su nombre, una
barra proporcional a sus errores frente a la que más tiene (naranja; gris y con el nombre en gris para «Sin etiqueta»),
su número de errores y, con periodo anterior para comparar, el veredicto y «antes N». El veredicto SHALL llevar flecha y
palabra: «↑ Sube» (ámbar), «↓ Baja» (verde), «= Estable» (gris) o «Nueva» (amarillo, sin flecha). En el móvil SHALL
verse las 6 primeras y, si hay más, el botón «Ver las N etiquetas», que despliega el resto con un fundido y pasa a «Ver
menos» con la flecha girada; en escritorio se ven todas, como tabla, sin ese botón.

#### Scenario: Fila con veredicto
- **WHEN** «Tiempos verbales» tiene 5 errores, 4 en el periodo de comparación y veredicto «Sube»
- **THEN** su fila muestra «Tiempos verbales», la barra completa, «5», «↑ Sube» y «antes 4»

#### Scenario: Etiqueta nueva
- **WHEN** «Phrasal verbs» tiene 2 errores y ninguno en el periodo de comparación
- **THEN** su fila muestra «Nueva» sin flecha y «antes 0»

#### Scenario: Dejada de fallar
- **WHEN** «Collocations» tiene 0 errores y 3 en el periodo de comparación
- **THEN** aparece al final del ranking con «0», sin barra, «↓ Baja» y «antes 3»

#### Scenario: Más de seis etiquetas en el móvil
- **WHEN** hay 10 filas en el ranking en el móvil
- **THEN** se ven 6 y «Ver las 10 etiquetas»; al pulsarlo se ven las 10 y el botón dice «Ver menos»

#### Scenario: Escritorio
- **WHEN** hay 10 filas en el ranking en escritorio
- **THEN** se ven las 10 en la tabla, a la derecha de la columna con «Dónde más fallo» y «Lo que he mejorado»

### Requirement: Sin periodo anterior para comparar
Si el servidor indica que no hay datos de comparación, la sección SHALL mostrar «Dónde más fallo» y el ranking sin
veredictos ni «antes N», sin la tarjeta «Lo que he mejorado», con la línea de ayuda «Aún no hay un periodo anterior para
comparar. Toca una para ver sus registros.» y la cabecera sin «frente a …».

#### Scenario: Primera semana de uso
- **WHEN** el periodo de comparación no tiene datos
- **THEN** la cabecera dice «Errores por etiqueta · 1–10 dic», las filas no tienen veredicto y no se ve «Lo que he
  mejorado»

### Requirement: Sin errores en el periodo
Si el periodo no tiene errores pero el periodo de comparación sí, la sección SHALL mostrar una tarjeta oscura con un
check amarillo, «Ningún error en este periodo» y «En <periodo de comparación> apuntaste N.», y debajo «Lo que he
mejorado»; sin «Dónde más fallo» ni ranking. Si no hay errores en ninguno de los dos, SHALL mostrar la misma tarjeta con
«Sin errores en este periodo», sin la segunda línea ni más tarjetas.

#### Scenario: Ningún error en este periodo
- **WHEN** el periodo no tiene errores y en 1–10 nov hubo 19
- **THEN** se ve «Ningún error en este periodo», «En 1–10 nov apuntaste 19.» y «Lo que he mejorado»

#### Scenario: Sin errores en ninguno
- **WHEN** ninguno de los dos periodos tiene errores
- **THEN** se ve «Sin errores en este periodo» y no hay ranking

### Requirement: Abrir los registros de una etiqueta
Cada fila del ranking y cada etiqueta de «Dónde más fallo» y «Lo que he mejorado» SHALL ser un enlace con flecha que
abre Registros con estos filtros, y solo estos: el periodo de la sección como periodo personalizado, el tipo «Error» y
la etiqueta (o «Sin etiqueta»). La búsqueda de Registros SHALL vaciarse. El enlace SHALL tener un nombre accesible con la
etiqueta, sus errores, los del periodo de comparación si los hay y «Ver sus registros» («Tiempos verbales: 5 errores, 4
en 1–10 nov. Ver sus registros»). Al pulsarlo se marca su fondo; en escritorio, también al pasar el ratón.

#### Scenario: Abrir una etiqueta
- **WHEN** con «Mes» el 10 de diciembre se toca «Preposiciones»
- **THEN** se abre Registros con los filtros «1 dic – 10 dic», «Error» y «Preposiciones», y muestra sus 3 errores

#### Scenario: Abrir «Sin etiqueta»
- **WHEN** se toca la fila «Sin etiqueta»
- **THEN** se abre Registros con el periodo, «Error» y «Sin etiqueta», y muestra solo los errores sin etiquetas

#### Scenario: Se quitan los filtros anteriores
- **WHEN** en Registros estaba activo «Pendientes» y una búsqueda, y se toca una etiqueta en Métricas
- **THEN** Registros muestra solo el periodo, «Error» y esa etiqueta, sin búsqueda

### Requirement: Carga y error de «Por tipo de error»
Mientras cargan los errores por etiqueta, la sección SHALL mostrar un esqueleto con la forma de las dos tarjetas
destacadas (nombre accesible «Cargando los errores por tipo»). Si la petición falla, SHALL mostrar solo en la sección el
aviso «No se han podido cargar tus errores por tipo.» con «Reintentar», que vuelve a pedirlos, sin afectar al resumen ni
a la evolución. Al cambiar de periodo, la sección SHALL mantener lo anterior hasta tener lo nuevo, sin volver al
esqueleto.

#### Scenario: Fallo solo en la sección
- **WHEN** la petición de errores por etiqueta responde `500` y el resumen carga bien
- **THEN** el resumen se ve y la sección muestra el aviso con «Reintentar»; al pulsarlo, vuelve a pedir y muestra los
  datos

#### Scenario: Cambio de periodo
- **WHEN** se pasa de «Mes» a «Semana»
- **THEN** la sección no vuelve al esqueleto y cambia a los datos de la semana cuando llegan

## Decisions

### Render metrics evolution charts with custom SVG components instead of a third-party charting library

**Status:** Auto-accepted (unreviewed)
**Date:** 2026-12-11
**ID:** bc1f821b

The design for the metrics evolution screen (change 22-evolucion-errores, design.md §4) requires custom visuals: 'Sin clases' gaps, period band, hatching, and dashed block averages. A charting library would need significant overrides to achieve these, while also adding non-trivial bundle weight to a mobile PWA. Custom SVG components (ChartFrame, AverageChart, BarsChart) with geometry computed in pure functions give full control at zero dependency cost.

**Consequences:** All chart geometry lives in pure functions in model/chartGeometry.ts, making it independently unit-testable. SVG viewports are sized to the real rendered width via ResizeObserver (useElementWidth). No charting library dependency is introduced. Future chart types in this feature should follow the same SVG-first pattern.
