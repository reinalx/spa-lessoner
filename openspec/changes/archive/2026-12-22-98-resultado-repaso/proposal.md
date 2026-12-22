## Why

La historia [reinalx/mic-lessoner#152](https://github.com/reinalx/mic-lessoner/issues/152) «Ver el resultado de un
repaso» (épica [#143](https://github.com/reinalx/mic-lessoner/issues/143), fase 1) cierra el repaso: al responder la última
pregunta o al abandonarlo se ve cómo ha ido. La [#97](https://github.com/reinalx/spa-lessoner/issues/97) (change
`97-repasar-con-test`) dejó la ruta `/tests/repaso/:id/resultado` llevando a Tests. Esta subtarea,
[reinalx/spa-lessoner#98](https://github.com/reinalx/spa-lessoner/issues/98), construye esa pantalla sobre el contrato de
la `[BE]` [reinalx/mic-lessoner#154](https://github.com/reinalx/mic-lessoner/issues/154) (change `154-resultado-repaso`).

- Propuesta funcional acordada: versión 2, último comentario `<!-- functional-brief: 152 -->` de la historia.
- Diseño aprobado en [#153](https://github.com/reinalx/mic-lessoner/issues/153) (`<!-- design: 153 -->`), página
  [#152 Resultado del repaso](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h152) del canvas «Lessoner · Sistema
  visual». Mesas:
  - `H152-Resultado-movil` (prop `estado`: `normal`, `perfecto`, `flojo`, `desplegado`, `aldia`, `incompleto`, `cargando`,
    `error`);
  - `H152-Resultado-escritorio` (`normal`, `desplegado`, `flojo`, `aldia`, `perfecto`);
  - celebración: `H152-Celebracion-movil`, `H152-BarraConfeti` (tiempos y curvas exactos) y
    `H152-PerfectoSecuencia-movil`.

## What Changes

- **Pantalla de resultado** (`/tests/repaso/:id/resultado`), a pantalla completa, con `GET
  /api/practice/tests/{id}/result`:
  - tarjeta con el porcentaje, el mensaje, la barra de tramos en el orden de las preguntas y la leyenda «15 bien · 2 con
    pista · 3 fallos · 6 min»; en un repaso abandonado, el chip «Incompleto · respondiste 7 de 20»;
  - «Tus respuestas»: Falladas, Con pista y Acertadas, plegadas y con su número; cada pregunta abre el detalle de su
    entrada, salvo si la entrada se ha eliminado;
  - «Lo que has conseguido»: las dominadas con sus frases y «N vuelven a empezar»; sin dominadas, «Para seguir
    practicando»; sin ninguna de las dos, no sale;
  - siguiente paso, con el resumen de la #148 pedido de nuevo: «Te quedan N para hoy» con «Empezar otro repaso», o «Estás al
    día» con el siguiente repaso; siempre se puede volver a Tests;
  - carga y error con «Reintentar».
- **Celebración** del repaso perfecto (2,3 s), solo al terminarlo: ni al recargar ni al volver a abrir el resultado.
- **Escritorio**: banda con el porcentaje, el mensaje y el siguiente paso, y debajo dos columnas; Esc vuelve a Tests.
  Los estados **incompleto, cargando y error no tienen mesa de escritorio**: se derivan de las de móvil (design.md §8).
- **Del repaso al resultado**: se sustituye la ruta, para que «atrás» no vuelva al repaso terminado. Al abandonar sin haber
  respondido nada se va directo a Tests.
- **Detalle de una entrada**: abierto desde el resultado, cerrarlo vuelve al resultado y no a «Registros».

Fuera de alcance:
- El historial de repasos y su evolución (#155), también el texto del botón al abrir un resultado antiguo con otro repaso
  a medias.
- Repetir al momento las falladas (fase 2).
- Las reglas del resultado (porcentaje, perfecto, dominadas, vuelven a empezar): las decide el backend.

La PR va apilada sobre la de la #97.

## Capabilities

### New Capabilities
- `practice`: ver el resultado de un repaso, y qué pasa al terminarlo o abandonarlo. La capacidad la abre el change
  `96-apartado-tests` y la amplía `97-repasar-con-test`, que aún no están archivados: este modifica dos requisitos del
  segundo, así que se archiva después de los dos.

### Modified Capabilities
- `entries`: el detalle abierto desde el resultado de un repaso vuelve al resultado al cerrarse.

## Impact

- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados con `npm run api:sync` desde la rama
  `feat/154-resultado-repaso` de `mic-lessoner` (o, mientras no exista, mocks de MSW de su contrato).
- `src/features/practice/`: `pages/PracticeResultPage.tsx`, `components/result/`, `model/`, `hooks/`, `api/`, `testing/`,
  y los cambios en `PracticeTestPage` y `ExitPracticeSheet` de la #97.
- `src/features/entries/`: `EntryDetailRoute`, `EntryDetailContent`, el origen del detalle e `index.ts`.
- `src/app/router.tsx`: la pantalla en la ruta del resultado.
- `src/shared/ui`: tokens e iconos que falten.
