## ADDED Requirements

### Requirement: Progreso al entrar en Tests
La pantalla «Tests» SHALL pedir `GET /api/practice/progress` cada vez que se entra en ella, a la vez que el resumen, y volver a
pedirlo tras responder o abandonar un repaso y al registrar, editar, eliminar o restaurar una entrada. Mientras refresca,
SHALL seguir mostrando lo anterior.

Con la tarjeta de repaso, el repaso a medias o «Estás al día», SHALL mostrar debajo, en este orden, «Tus niveles», «Tus
resultados», «Se te resisten» y «Repasos anteriores», con títulos de 18 px. Sin entradas, MUST NOT mostrar ninguna.

#### Scenario: Orden de las secciones
- **WHEN** hay entradas que repasar, 12 repasos completos y 7 entradas que se resisten
- **THEN** se ven la tarjeta de repaso y las cuatro secciones, en el orden de `H155-Tests-movil` (`historial` `completo`)

#### Scenario: Volver de un repaso
- **WHEN** se termina un repaso y se vuelve a Tests
- **THEN** los niveles y «Repasos anteriores» ya cuentan ese repaso, sin recargar

#### Scenario: Entrada eliminada
- **WHEN** se elimina una entrada que se resiste y se vuelve a Tests
- **THEN** ya no sale en «Se te resisten» ni cuenta en su nivel, y «Repasos anteriores» no cambia

### Requirement: Tus niveles
«Tus niveles» SHALL mostrar «Cada acierto sube la entrada de nivel y la aleja más.» y seis barras con su cifra encima y su plazo
debajo: Nuevas (hoy), N1 (1 día), N2 (3 días), N3 (7 días), N4 (14 días) y N5 (30 días); en escritorio, «Nivel 1» a «Nivel
5». El alto de cada barra SHALL ser proporcional al del escalón con más entradas; un escalón sin ninguna SHALL mostrar 0 y una
línea gris. Un lector de pantalla SHALL leer cada escalón con su cifra y su plazo.

La última fila SHALL mostrar «N dominadas» con «Vuelven a los 60 días para comprobarlas» («1 dominada» y «Vuelve a los 60 días
para comprobarla») y abrir `/tests/dominadas`. Con 0, SHALL decir «0 dominadas» y «Se dominan al acertarlas en el nivel 5», y
MUST NOT ser un enlace.

#### Scenario: Reparto
- **WHEN** el progreso trae `newEntries` 6, 8 entradas en el nivel 1 y ninguna en el nivel 5
- **THEN** la barra de N1 es la más alta, la de Nuevas es más baja, y N5 muestra «0» con la línea gris

#### Scenario: Nueve dominadas
- **WHEN** `masteredEntries` es 9 y se pulsa la fila «9 dominadas»
- **THEN** se abre `/tests/dominadas`

#### Scenario: Ninguna dominada
- **WHEN** `masteredEntries` es 0
- **THEN** se ve «0 dominadas» con «Se dominan al acertarlas en el nivel 5» y no hay enlace

### Requirement: Tus resultados
Con `results`, «Tus resultados» SHALL mostrar «N repasos completos» (`completedTests`) a la derecha del título, el porcentaje
(`scorePercentage`) en grande con «de aciertos» y «Últimos N repasos completos», y una barra por cada repaso de `tests`, del más
antiguo al más reciente, de alto igual a su porcentaje sobre un fondo que marca el 100 %. La última SHALL ir en negro con su
fecha y su porcentaje debajo («16 dic · 85%»), y bajo la primera, su fecha. Las barras SHALL tener como texto alternativo todos
los porcentajes en orden. Sin `results`, la sección MUST NOT mostrarse. MUST NOT comentar si se sube o se baja.

#### Scenario: Diez repasos
- **WHEN** `completedTests` es 12, `scorePercentage` 77 y `tests` trae 10
- **THEN** se ve «12 repasos completos», «77%», «Últimos 10 repasos completos» y 10 barras, como en `H155-Tests-movil`

#### Scenario: Cuatro repasos
- **WHEN** `tests` trae 4
- **THEN** se ve «Últimos 4 repasos completos» y 4 barras

#### Scenario: Un solo repaso
- **WHEN** hay un único repaso completo
- **THEN** no se ve «Tus resultados» y el repaso sale en «Repasos anteriores», como en `H155-TestsUnRepaso-movil`

### Requirement: Se te resisten
«Se te resisten» SHALL mostrar las entradas de `topStruggling`: la frase corregida con lo cambiado en amarillo, «Nivel N»
debajo y a la derecha el número de fallos con «fallos», sin rojo. Cada una SHALL abrir el detalle de su entrada. Si
`strugglingEntries` es mayor que 3, una fila al pie, «Ver las N», SHALL abrir `/tests/se-resisten`. Sin ninguna, la sección MUST
NOT mostrarse.

#### Scenario: Siete entradas
- **WHEN** `strugglingEntries` es 7
- **THEN** se ven 3 entradas y «Ver las 7», que abre `/tests/se-resisten`

#### Scenario: Tres entradas
- **WHEN** `strugglingEntries` es 3
- **THEN** se ven las 3 sin fila al pie

#### Scenario: Ninguna
- **WHEN** `strugglingEntries` es 0
- **THEN** la sección no se ve y no queda ningún hueco

### Requirement: Repasos anteriores en Tests
«Repasos anteriores» SHALL mostrar los repasos de `lastTests`, cada uno con su porcentaje, su fecha («Mié 16 dic», con el año si
no es el actual) y «N preguntas · T» con el tiempo en el formato del resultado; uno incompleto SHALL llevar el chip gris
«Incompleto» y «7 de 20 preguntas · 2 min». Cada uno SHALL abrir su resultado. Si `finishedTests` es mayor que 3, una fila al
pie, «Ver los N», SHALL abrir `/tests/anteriores`. Sin ninguno, SHALL mostrar «Aún no has terminado ningún repaso» y «Aquí verás
cada uno con lo que acertaste y lo que fallaste.».

#### Scenario: Catorce repasos
- **WHEN** `finishedTests` es 14 y el segundo de `lastTests` es incompleto
- **THEN** se ven 3 repasos, el segundo con el chip «Incompleto», y «Ver los 14»

#### Scenario: Abrir un repaso
- **WHEN** se pulsa un repaso
- **THEN** se abre `/tests/repaso/<id>/resultado`, sin celebración

#### Scenario: Ninguno
- **WHEN** `finishedTests` es 0
- **THEN** se ve el estado vacío de `H155-TestsSinRepasos-movil`

### Requirement: Fallo al cargar el progreso
Si el resumen carga y el progreso no, la tarjeta de repaso SHALL seguir utilizable y en el sitio de las secciones SHALL verse «No
se han podido cargar tus repasos.» con «Reintentar», que vuelve a pedir el progreso.

#### Scenario: Reintentar
- **WHEN** el progreso responde `500`, el resumen carga y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ven «Empezar repaso» y el aviso, y después las secciones

### Requirement: Lista de repasos anteriores
`/tests/anteriores` SHALL mostrar los repasos de `GET /api/practice/tests`, pedidos con la zona del dispositivo, agrupados por mes
(«Diciembre 2026 · 5 repasos», con el total del mes), del más reciente al más antiguo y con las mismas filas que en Tests. Bajo
el título SHALL verse «14 repasos · 2 incompletos», sin la segunda parte si no hay ninguno. Con un solo repaso o incompleto,
SHALL ir en singular.

#### Scenario: Lista
- **WHEN** hay 14 repasos en noviembre y diciembre, 2 de ellos incompletos
- **THEN** se ven los dos meses con sus totales y «14 repasos · 2 incompletos», como en `H155-Repasos-movil`

#### Scenario: Volver del resultado
- **WHEN** se abre un repaso de la lista y se vuelve atrás
- **THEN** se ve la lista con los repasos que ya estaban cargados

### Requirement: Listas de entradas que se resisten y dominadas
`/tests/se-resisten` y `/tests/dominadas` SHALL mostrar las entradas de `GET /api/practice/entries` (`filter` `STRUGGLING` y
`MASTERED`), con «N entradas» bajo el título («1 entrada»). Cada una SHALL abrir el detalle de su entrada.
- «Se te resisten»: las mismas filas que en Tests y la nota «Las que has fallado dos veces o más. Cuando una llega al nivel 4,
  sale de aquí.».
- «Dominadas»: la frase con lo cambiado en amarillo y «Dominada el 16 dic · Vuelve el 14 feb» (la primera fecha, con el año si no
  es el actual), y la nota «Vuelven a los 60 días para comprobar que no se te han olvidado. Si fallas una, vuelve al nivel 1.».
  Si ya le toca, «Vuelve hoy».

#### Scenario: Se te resisten
- **WHEN** se abre `/tests/se-resisten` con 7 entradas
- **THEN** se ven «7 entradas», las filas de más a menos fallos y la nota, como en `H155-Resisten-movil`

#### Scenario: Dominadas
- **WHEN** se abre `/tests/dominadas` y la primera se dominó el 16 de diciembre
- **THEN** su fila dice «Dominada el 16 dic · Vuelve el 14 feb», como en `H155-Dominadas-movil`

#### Scenario: Dominada que ya toca
- **WHEN** a una dominada le tocaba ayer
- **THEN** su fila dice «Vuelve hoy»

### Requirement: Carga, error y páginas de las listas
Las tres listas SHALL cargar la página siguiente al acercarse al final, como «Clases», y volver a pedirse cuando cambian los
repasos o las entradas. Mientras llega la primera, SHALL verse cinco filas en gris, anunciadas como «Cargando repasos» o
«Cargando entradas». Si falla, SHALL verse «No se han podido cargar tus repasos.» («…tus entradas.» en las otras dos) con
«Reintentar». Si falla una página posterior, SHALL conservarse lo cargado y poderse reintentar.

Una lista que se queda sin nada SHALL llevar a Tests, donde su sección ya no se ve o está vacía.

#### Scenario: Segunda página
- **WHEN** hay 45 repasos y se llega al final de los 20 primeros
- **THEN** se añaden los 20 siguientes y un mes partido entre las dos páginas sigue siendo un solo grupo

#### Scenario: Error
- **WHEN** la primera página responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve `H155-RepasosError-movil` y después la lista

#### Scenario: Lista vacía
- **WHEN** se edita la frase de la única entrada que se resiste, abierta desde su lista, y se cierra el detalle
- **THEN** se ve Tests, sin la sección «Se te resisten»

### Requirement: Navegación de las listas
Las tres listas SHALL tener arriba una flecha «Volver a Tests», y en el móvil MUST NOT mostrar la barra inferior. En escritorio
SHALL seguir `H155-Repasos-escritorio`: enlace «Tests», título de 32 px y 640 px de ancho como máximo, con «Tests» activa en el
menú.

#### Scenario: Volver
- **WHEN** se abre una lista desde Tests y se pulsa la flecha
- **THEN** se vuelve a Tests y «atrás» no lleva otra vez a la lista

#### Scenario: Enlace directo
- **WHEN** se abre `/tests/dominadas` escribiendo la dirección y se pulsa la flecha
- **THEN** se abre Tests

### Requirement: Repaso de una entrada en su detalle
El bloque «Repaso de esta entrada» SHALL mostrar, según `review` de `GET /api/entries/{id}`:
- «Nivel N de 5», o «Dominada» con el trofeo, o «Nueva» si es `null`;
- «Le toca»: «Hoy» si es nueva, le toca hoy o va atrasada; «Mañana»; «Mié 23 dic» si es dentro de 7 días o menos; «14 feb» si es
  más tarde. «Hoy» es el día en la zona del dispositivo;
- cinco tramos, llenos hasta su nivel: todos si está dominada y ninguno si es nueva;
- «N aciertos» y «N fallos» («1 acierto», «1 fallo»), con un punto verde y otro rojo suave; si es nueva, «Aún no la has repasado».

Tras responder un repaso, el detalle SHALL mostrar el estado nuevo. Al editar la frase original o la corregida, SHALL pasar a
«Nueva» en cuanto se guarda; al editar lo demás, no cambia.

#### Scenario: Nivel 1
- **WHEN** `review` trae `level` 1, `correctAnswers` 4, `wrongAnswers` 5 y le toca hoy
- **THEN** se ve «Nivel 1 de 5», «Hoy», un tramo lleno, «4 aciertos» y «5 fallos», como en `H155-Detalle-movil`

#### Scenario: Nueva
- **WHEN** `review` es `null`
- **THEN** se ve «Nueva», «Hoy», cinco tramos vacíos y «Aún no la has repasado»

#### Scenario: Dominada
- **WHEN** hoy es 16 de diciembre y `review` trae `mastered` `true` y `dueAt` el 14 de febrero
- **THEN** se ve «Dominada» con el trofeo, «14 feb» y los cinco tramos llenos

#### Scenario: Atrasada
- **WHEN** le tocaba hace 3 días
- **THEN** se ve «Hoy»

#### Scenario: Frase editada
- **WHEN** en el detalle de una entrada del nivel 3 se cambia la frase corregida y se guarda
- **THEN** el bloque dice «Nueva», sin volver a abrir el detalle

## MODIFIED Requirements

### Requirement: Carga y error del resumen
Mientras no hay resumen, la pantalla SHALL mostrar solo la tarjeta y una sección en gris de `H155-TestsCargando-movil`, anunciadas
como «Cargando tus repasos». Si hay resumen y aún no hay progreso, SHALL mostrar la tarjeta de repaso y la sección en gris. Si
la petición del resumen falla, SHALL mostrar solo «No se han podido cargar tus repasos», «Comprueba la conexión. Hasta entonces
no se puede empezar un repaso.» y «Reintentar», que vuelve a pedir el resumen y el progreso.

#### Scenario: Cargando
- **WHEN** el resumen aún no ha respondido
- **THEN** se ven la tarjeta y una sección en gris, sin cifras ni botones

#### Scenario: Error y reintento
- **WHEN** la petición responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve el error de `H155-Tests-movil` (`estado` `error`), sin «Empezar repaso», y después el resumen

#### Scenario: Falta el progreso
- **WHEN** el resumen ya ha llegado y el progreso no
- **THEN** «Empezar repaso» ya se puede pulsar y debajo se ve la sección en gris

### Requirement: Tests en escritorio
Desde 900 px, la pantalla SHALL seguir `H155-Tests-escritorio`, con un máximo de 960 px: título «Tests», la tarjeta de repaso a
todo el ancho (la cifra a la izquierda y «Empezar repaso», de 220 × 48 px, con su nota a la derecha) y debajo dos filas de dos
secciones con la misma altura en cada fila: «Tus niveles» y «Tus resultados», y «Se te resisten» y «Repasos anteriores». Si no
caben dos por fila, SHALL ir una debajo de otra. Con tres secciones, «Repasos anteriores» SHALL ocupar la fila entera.

#### Scenario: Escritorio
- **WHEN** se abre «Tests» a 1280 px con algo para repasar y las cuatro secciones
- **THEN** la tarjeta de repaso ocupa como mucho 960 px, el botón «Empezar repaso» está a la derecha de la cifra y las secciones
  están en dos filas de dos

#### Scenario: Sin entradas que se resistan
- **WHEN** se abre a 1280 px sin ninguna entrada que se resista
- **THEN** «Repasos anteriores» ocupa la segunda fila entera

### Requirement: Movimiento en Tests
La tarjeta de repaso y las secciones de «Tests» SHALL entrar con un fundido y 6 px de subida en 260 ms, escalonadas a 0, 45, 85,
115 y 140 ms; las barras de niveles y de resultados MUST NOT animarse. Los botones SHALL encogerse a escala 0,97 al pulsarlos y
las filas SHALL cambiar de fondo al pasar el puntero y al pulsarlas. El punto de la navegación SHALL aparecer con un fundido y
escala de 0,9 a 1 en 150 ms; la carga SHALL ser estática. Con movimiento reducido, solo fundidos.

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y se abre «Tests»
- **THEN** las tarjetas aparecen solo con un fundido, sin subir, y el punto aparece sin escalar

### Requirement: Siguiente paso
Al entrar en el resultado, la SPA SHALL volver a pedir `GET /api/practice/summary` y mostrar, con las cifras recién
pedidas:
- si `dueEntries` es mayor que 0: «N», «Te quedan para hoy» («Te queda para hoy» si es 1) y «Otro repaso, si te apetece»;
  «Empezar otro repaso», que lleva a `/tests/repaso`, y «Volver a Tests»;
- si además hay un repaso a medias (`inProgressTest`), «Tienes un repaso a medias» en lugar de «Otro repaso, si te apetece» y
  «Continuar repaso» en lugar de «Empezar otro repaso», con el mismo destino;
- si es 0 y hay `nextReview`: «Estás al día», «Siguiente repaso: <día>, con N» (con el formato del día de Tests) y «Volver a
  Tests».

Mientras llega el resumen, SHALL verse un bloque de carga en su sitio, sin cifras anteriores al repaso. Si el resumen falla
o no hay siguiente repaso, SHALL quedar solo «Volver a Tests». El resto del resultado MUST NOT esperar al resumen.

#### Scenario: Quedan entradas
- **WHEN** el resumen trae `dueEntries` 7
- **THEN** se ve «7», «Te quedan para hoy» y «Empezar otro repaso», que abre `/tests/repaso`

#### Scenario: Resultado antiguo con un repaso a medias
- **WHEN** desde «Repasos anteriores» se abre un resultado y el resumen trae `dueEntries` 13 e `inProgressTest`
- **THEN** se ve «Continuar repaso», que abre `/tests/repaso`, y no «Empezar otro repaso»

#### Scenario: Al día
- **WHEN** hoy es miércoles 16 de diciembre de 2026 y el resumen trae `dueEntries` 0 y `nextReview`
  `{date: 2026-12-18, entries: 5}`
- **THEN** se ve «Estás al día», «Siguiente repaso: viernes 18, con 5» y «Volver a Tests», sin «Empezar otro repaso», como en
  `H152-Resultado-movil` (`estado` `aldia`)

#### Scenario: Cifras recientes
- **WHEN** antes del repaso el resumen en caché decía 27 y, tras responder 20, el servidor dice 7
- **THEN** el resultado nunca muestra 27

#### Scenario: Falla el resumen
- **WHEN** el resultado carga y el resumen responde `500`
- **THEN** se ve el resultado entero y «Volver a Tests», sin cifras de lo que queda

## REMOVED Requirements

### Requirement: Progreso y repasos anteriores
**Reason**: la escalera fija, la tarjeta de dominadas sin enlace y el estado vacío permanente se sustituyen por secciones con datos.
**Migration**: «Tus niveles» (la escalera y las dominadas) y «Repasos anteriores en Tests» (el estado vacío, con los mismos
textos).
