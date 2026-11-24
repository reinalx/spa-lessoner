# ADR-0005: The entry type lives in the draft and entryKind reads entry.type

## Status

accepted

**Domains**: 

## Context

Entries now carry type ERROR or IMPROVEMENT from the contract of mic-lessoner#31. entryKind is the only place that maps it to the presentation kind, and the draft carries the type to send, so cards, tables, counters and the edit mode inherit it.

## Decision

The entry type lives in the draft and entryKind reads entry.type

## Consequences

draftStorage moves to version 3 and reads versions 1 and 2 as ERROR; edits send type only when it changes; changing the type never clears what was typed.

> Recorded by openlore decisions on 2026-11-24
> Decision ID: df92b1bf


