# ADR-0007: Delete entries without optimistic update and undo through a keyed base toast

## Status

accepted

**Domains**: 

## Context

Story mic-lessoner#41 asks to delete an entry without confirmation and undo it for 6 seconds. The SPA consumes DELETE /api/entries/{id} and POST /api/entries/{id}/restore from mic-lessoner#43 (only the last deleted entry is restorable). A single useDeleteEntry action (menu, Supr key, edit sheet and detail of #20) removes the entry from the cache only after the 204, so a failure never makes it disappear and come back, then invalidates every query depending on entries. The base ToastProvider gains a key option so a new deletion replaces the previous notice (matching the server rule that only the last deletion is undoable), error toasts are announced with role=alert, and the toast region sits above the floating Add button on mobile and bottom-right on desktop.

## Decision

Delete entries without optimistic update and undo through a keyed base toast

## Consequences

Entries disappear after the request round-trip, not instantly. All toasts move to the new position. The detail route closes itself when its entry is deleted.

> Recorded by openlore decisions on 2026-11-24
> Decision ID: 353c9132


