# ADR-0001: Guardar el borrador de la entrada y su clave de idempotencia en localStorage antes de enviar, y borrarlos al guardar

## Status

accepted

**Domains**: 

## Context

Un 401 durante el envío desmonta el formulario y se perdería lo escrito. Persistir el borrador y la clave de idempotencia antes de enviar permite recuperarlos al volver a montar, y reintentar sin duplicar la entrada.

## Decision

Guardar el borrador de la entrada y su clave de idempotencia en localStorage antes de enviar, y borrarlos al guardar

## Consequences

El borrador y la clave sobreviven a desmontajes y recargas; se eliminan solo cuando el guardado se confirma. Requiere un módulo de almacenamiento tolerante a localStorage no disponible.

> Recorded by openlore decisions on 2026-10-14
> Decision ID: a0b10dc7


