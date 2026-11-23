# ADR-0003: Listado de entradas: useInfiniteQuery con criterios en la clave y ruta hija de detalle

## Status

accepted

**Domains**: 

## Context

Seguir el patrón de listado paginado de class-sessions (#8) para 'Registros' (#17): useInfiniteQuery con centinela, criterios vacíos en la clave y los parámetros para #55/#58, y detalle como ruta hija /entradas/:id para no desmontar el listado. Componentes EntryLog* nuevos para no tocar los de la clase en curso.

## Decision

Listado de entradas: useInfiniteQuery con criterios en la clave y ruta hija de detalle

## Consequences

#55 y #58 amplían EntryListCriteria sin tocar el hook; #61 sustituye el hijo de la ruta por el modal; la clase en curso sigue con EntryCard/EntryTable.

> Recorded by openlore decisions on 2026-11-23
> Decision ID: b444495e


