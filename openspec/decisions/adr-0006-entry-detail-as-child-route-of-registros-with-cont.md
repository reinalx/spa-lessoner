# ADR-0006: Entry detail as child route of Registros with context-fed neighbours and in-place editing on useEntryEditor

## Status

accepted

**Domains**: 

## Context

Follows approved OpenSpec change 20-ver-detalle-entrada: /entradas/:id renders a mobile sheet or desktop panel without unmounting the list; neighbours come from the visible list via Outlet context; editing reuses useEntryEditor; class card is injected as a slot from class-sessions to respect feature boundaries.

## Decision

Entry detail as child route of Registros with context-fed neighbours and in-place editing on useEntryEditor

## Consequences

EntriesPage exposes an EntryListContext through the Outlet; entries gains EntryClassSlot; shared/ui gains useSwipeToClose; openapi.yml merged by hand (getEntry added) because the mic branch for #63 predates the list contract of #17.

> Recorded by openlore decisions on 2026-11-24
> Decision ID: d6e4fb3b


