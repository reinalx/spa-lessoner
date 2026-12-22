## Purpose

El apartado «Tests» de la SPA: qué tiene el estudiante para repasar hoy, si le toca repasar, si tiene un repaso a
medias o está al día, y el aviso en la navegación cuando toca repasar.

## ADDED Requirements

### Requirement: Resumen de repaso al entrar en Tests
La pantalla «Tests» (`/tests`) SHALL pedir `GET /api/practice/summary` con `timeZone` igual a la zona horaria del
dispositivo cada vez que se entra en ella, también al volver de un repaso, y SHALL volver a pedirlo al registrar,
editar, eliminar o restaurar una entrada y al empezar o terminar una clase. Mientras refresca, SHALL seguir mostrando
las cifras anteriores.

#### Scenario: Zona del dispositivo
- **WHEN** el dispositivo está en `Europe/Madrid` y se abre «Tests»
- **THEN** la SPA pide `GET /api/practice/summary?timeZone=Europe%2FMadrid`

#### Scenario: Volver a entrar
- **WHEN** se sale de «Tests» y se vuelve a entrar
- **THEN** la SPA vuelve a pedir el resumen

#### Scenario: Entrada registrada
- **WHEN** con «Tests» abierta se registra una entrada desde el botón de nueva entrada
- **THEN** la SPA vuelve a pedir el resumen y la cifra se actualiza

### Requirement: Tarjeta de repaso
Cuando hay algo para repasar (`dueEntries` > 0) y no hay repaso a medias, la pantalla SHALL mostrar la tarjeta de
repaso con: la cifra `dueEntries` en grande y «para repasar»; una barra de dos tramos proporcionales a `newEntries`
y `recallEntries` con la leyenda «N nuevas · N para recordar» (sin el tramo ni su leyenda si es 0); el botón «Empezar
repaso», que lleva a `/tests/repaso`, y la nota «Hasta 20 preguntas». Con más de 20 para repasar SHALL mostrar el
total. Si `reminder` es `true`, la tarjeta SHALL ir resaltada en amarillo suave con el chip «Te toca repasar» y
«Llevas N clases sin repasar» (N = `finishedClassesSinceLastPractice`); si no, neutra, con el chip «Para hoy» y
«Repasa cuando te venga bien».

#### Scenario: Te toca repasar
- **WHEN** el resumen trae `dueEntries` 18, `newEntries` 6, `recallEntries` 12, `reminder` `true` y
  `finishedClassesSinceLastPractice` 2
- **THEN** la tarjeta es amarilla, con «Te toca repasar», «Llevas 2 clases sin repasar», «18 para repasar», «6 nuevas ·
  12 para recordar», «Empezar repaso» y «Hasta 20 preguntas», como en `H146-Tests-movil` (`estado` `toca`)

#### Scenario: Sin aviso
- **WHEN** el resumen trae `dueEntries` 18 y `reminder` `false`
- **THEN** la tarjeta es blanca, con «Para hoy» y «Repasa cuando te venga bien», como en `H146-TestsNormal-movil`

#### Scenario: Más de 20
- **WHEN** el resumen trae `dueEntries` 45
- **THEN** la tarjeta dice «45 para repasar» y «Hasta 20 preguntas»

#### Scenario: Solo nuevas
- **WHEN** el resumen trae `newEntries` 4 y `recallEntries` 0
- **THEN** la barra tiene un solo tramo y la leyenda solo dice «4 nuevas»

#### Scenario: Empezar
- **WHEN** se pulsa «Empezar repaso»
- **THEN** la SPA abre `/tests/repaso`

### Requirement: Repaso a medias
Si el resumen trae `inProgressTest`, la tarjeta SHALL mostrar en su lugar el chip «Repaso a medias», «Sigue donde lo
dejaste», la cifra `answered` en grande con «de N respondidas» (N = `questions`), una barra de N tramos con los
respondidos marcados, «Lo que has respondido ya cuenta. Te quedan M.» (M = `questions` − `answered`), el botón
«Continuar repaso», que lleva a `/tests/repaso`, y la nota «Puedes abandonarlo desde dentro». MUST NOT ofrecer
empezar otro repaso.

#### Scenario: Siete de veinte
- **WHEN** el resumen trae `inProgressTest` con `answered` 7 y `questions` 20
- **THEN** la tarjeta muestra «7», «de 20 respondidas», 7 de 20 tramos marcados, «Te quedan 13.» y «Continuar
  repaso», sin «Empezar repaso», como en `H146-TestsMedias-movil`

#### Scenario: Repaso a medias aunque toque repasar
- **WHEN** el resumen trae `inProgressTest` y `reminder` `true`
- **THEN** la tarjeta es la del repaso a medias y «Tests» lleva el punto en la navegación

### Requirement: Al día
Si hay entradas, no hay nada para repasar y no hay repaso a medias, la pantalla SHALL mostrar «Estás al día», «Nada
pendiente por hoy. Lo practicado vuelve cuando toca.» y «Siguiente repaso: <día>, con N» con `nextReview`. El día SHALL
escribirse con el día de la semana y el número («jueves 18») si cae en los próximos 7 días, y con el mes («lunes 18 de
enero») si cae más tarde.

#### Scenario: Siguiente repaso esta semana
- **WHEN** hoy es martes 15 de diciembre de 2026 y el resumen trae `nextReview` `{date: 2026-12-17, entries: 5}`
- **THEN** se ve «Estás al día» y «Siguiente repaso: jueves 17, con 5», como en `H146-TestsAlDia-movil`

#### Scenario: Siguiente repaso más adelante
- **WHEN** hoy es martes 15 de diciembre de 2026 y `nextReview` es `{date: 2027-01-18, entries: 2}`
- **THEN** se ve «Siguiente repaso: lunes 18 de enero, con 2»

### Requirement: Sin entradas
Si el propietario no tiene entradas (`totalEntries` 0) y no hay repaso a medias, la pantalla SHALL mostrar solo «Aún no
hay nada que repasar», «Tus repasos salen de los errores y mejoras que registras. Apunta el primero y podrás
practicarlo aquí.» y el botón «Registrar un error», que abre la hoja de nueva entrada. MUST NOT mostrar el progreso ni
los repasos anteriores.

#### Scenario: Primera vez
- **WHEN** el resumen trae `totalEntries` 0
- **THEN** se ve el estado vacío de `H146-TestsVacia-movil` y al pulsar «Registrar un error» se abre la hoja de nueva
  entrada

### Requirement: Progreso y repasos anteriores
Con la tarjeta de repaso, el repaso a medias o «Estás al día», la pantalla SHALL mostrar debajo «N dominadas» con «Vuelven
a los 60 días para comprobarlas» (N = `masteredEntries`; «1 dominada» y «Vuelve a los 60 días para comprobarla» si es 1),
sin enlace; la escalera fija «Cada acierto la aleja un poco más» (nivel 1, 1 día; nivel 2, 3 días; nivel 3, 7 días;
nivel 4, 14 días; nivel 5, 30 días; dominada, 60 días), y la sección «Repasos anteriores» con «Aún no has terminado ningún
repaso» y «Aquí verás cada uno con lo que acertaste y lo que fallaste.».

#### Scenario: Nueve dominadas
- **WHEN** el resumen trae `masteredEntries` 9
- **THEN** se ve «9 dominadas», la escalera de seis peldaños y «Repasos anteriores» con su estado vacío

#### Scenario: Una sola dominada
- **WHEN** el resumen trae `masteredEntries` 1
- **THEN** se ve «1 dominada» con «Vuelve a los 60 días para comprobarla»

#### Scenario: Ninguna dominada
- **WHEN** el resumen trae `masteredEntries` 0 y `dueEntries` 3
- **THEN** se ve «0 dominadas» bajo la tarjeta de repaso

### Requirement: Carga y error del resumen
Mientras no hay resumen, la pantalla SHALL mostrar solo la tarjeta en gris de `H146-TestsCargando-movil`, anunciada
como «Cargando tus repasos». Si la petición falla, SHALL mostrar solo «No se han podido cargar tus repasos», «Comprueba
la conexión. Hasta entonces no se puede empezar un repaso.» y «Reintentar», que vuelve a pedirlo.

#### Scenario: Cargando
- **WHEN** el resumen aún no ha respondido
- **THEN** se ve la tarjeta en gris, sin cifras ni botones

#### Scenario: Error y reintento
- **WHEN** la petición responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve el error de `H146-TestsError-movil`, sin «Empezar repaso», y después el resumen

### Requirement: Aviso «te toca repasar» en la navegación
Cuando el resumen trae `reminder` `true`, «Tests» SHALL mostrar en la navegación, desde cualquier sección, un punto
negro de 8 px sin número: sobre su icono en la barra inferior del móvil y al final de su fila en el menú lateral de
escritorio. Su nombre accesible SHALL ser «Tests, te toca repasar». Si `reminder` es `false`, mientras no se conoce el
resumen o si no se ha podido cargar, MUST NOT mostrarse el punto y el nombre accesible SHALL ser «Tests». El backend ya
devuelve `reminder` `false` con una clase en curso.

#### Scenario: Toca repasar en móvil
- **WHEN** el resumen trae `reminder` `true` y se está en «Registros» a 390 px
- **THEN** «Tests» lleva el punto sobre su icono y se anuncia como «Tests, te toca repasar», como en
  `H146-AvisoNav-movil`

#### Scenario: Toca repasar en escritorio
- **WHEN** el resumen trae `reminder` `true` a 1280 px
- **THEN** la fila «Tests» del menú lateral lleva el punto al final, como en `H146-Tests-escritorio`

#### Scenario: Empieza una clase
- **WHEN** había punto y se empieza una clase
- **THEN** la SPA vuelve a pedir el resumen y, con `reminder` `false`, el punto desaparece

#### Scenario: Sin aviso
- **WHEN** el resumen trae `reminder` `false` o la petición falla
- **THEN** «Tests» no lleva punto y se anuncia como «Tests»

### Requirement: Tests en escritorio
Desde 900 px, la pantalla SHALL seguir `H146-Tests-escritorio`: título «Tests» y tres bandas a todo el ancho, con un
máximo de 960 px (repaso, progreso con «dominadas» y la escalera en la misma banda, y repasos anteriores); en la tarjeta
de repaso, la cifra a la izquierda y «Empezar repaso» (220 × 48 px) con su nota a la derecha.

#### Scenario: Escritorio
- **WHEN** se abre «Tests» a 1280 px con algo para repasar
- **THEN** la tarjeta de repaso, la banda de progreso y «Repasos anteriores» ocupan como mucho 960 px y el botón
  «Empezar repaso» está a la derecha de la cifra

### Requirement: Movimiento en Tests
Las tarjetas de «Tests» SHALL entrar con un fundido y 6 px de subida, escalonadas a 0, 45 y 85 ms (repaso, progreso y
repasos anteriores); los botones SHALL encogerse a escala 0,97 al pulsarlos; el punto de la navegación SHALL aparecer con
un fundido y escala de 0,9 a 1 en 150 ms; la carga SHALL ser estática. Con movimiento reducido, solo fundidos.

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y se abre «Tests»
- **THEN** las tarjetas aparecen solo con un fundido, sin subir, y el punto aparece sin escalar
