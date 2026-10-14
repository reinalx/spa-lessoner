# ADR-0002: Alojar la lógica reutilizable de captura en el hook useEntryCapture y dejar foco y avisos en EntryForm

## Status

accepted

**Domains**: 

## Context

Separar la lógica de captura (borrador, envío, idempotencia) de la presentación hace el hook reutilizable desde otras superficies, como la hoja inferior, mientras el foco y los avisos dependen del DOM y de la UI concreta del formulario.

## Decision

Alojar la lógica reutilizable de captura en el hook useEntryCapture y dejar foco y avisos en EntryForm

## Consequences

EntryForm queda como capa fina de UI; la lógica se prueba sin montar el formulario.

> Recorded by openlore decisions on 2026-10-14
> Decision ID: 9ea11df4


