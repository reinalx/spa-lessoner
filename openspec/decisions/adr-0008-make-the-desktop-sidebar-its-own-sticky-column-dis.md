# ADR-0008: Make the desktop sidebar its own sticky column (display: contents on mobile)

## Status

accepted

**Domains**: 

## Context

The sidebar slots shared grid rows with main, so the page header changed the brand row height (6 px jump in Registros) and the sidebar scrolled away. A sticky 100dvh flex column decouples it from main; on mobile the wrapper is display: contents so the existing single-element grid placement does not change. Approved in OpenSpec change 64-layout-estable.

## Decision

Make the desktop sidebar its own sticky column (display: contents on mobile)

## Consequences

Desktop grid is two columns (sidebar | main) with rows topbar/main; sidebar scrolls internally on short windows.

> Recorded by openlore decisions on 2026-12-01
> Decision ID: ddee4902


