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

## Decisions

### Render metrics evolution charts with custom SVG components instead of a third-party charting library

**Status:** Auto-accepted (unreviewed)
**Date:** 2026-12-11
**ID:** bc1f821b



The design for the metrics evolution screen (change 22-evolucion-errores, design.md §4) requires custom visuals: 'Sin clases' gaps, period band, hatching, and dashed block averages. A charting library would need significant overrides to achieve these, while also adding non-trivial bundle weight to a mobile PWA. Custom SVG components (ChartFrame, AverageChart, BarsChart) with geometry computed in pure functions give full control at zero dependency cost.

**Consequences:** All chart geometry lives in pure functions in model/chartGeometry.ts, making it independently unit-testable. SVG viewports are sized to the real rendered width via ResizeObserver (useElementWidth). No charting library dependency is introduced. Future chart types in this feature should follow the same SVG-first pattern.
