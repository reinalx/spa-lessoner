# ADR-0011: Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA

## Status

accepted

**Domains**: entries, class-sessions, tags

## Context

Spec 68-rasgos-plantilla (approved in reinalx/spa-lessoner#68). «Empezar una clase ahora» must only start a class when the entry is saved, never when the option is picked or the sheet is cancelled. The draft stores a NEW_CLASS sentinel in classSessionId; useEntryCapture accepts an optional prepareClass(draft) that the app injects from class-sessions (POST /api/class-sessions, then the draft switches to the running class with an empty classSessionId so the server assigns it). This keeps the entries feature free of class-sessions internals, as ClassFieldSlot already does. Tags become neutral chips: tagColor/TAG_COLORS are removed and the API color field is ignored by the SPA, because the approved design (mic-lessoner#127) keeps color only for error, improvement, pending and the correction marker.

## Decision

Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA

## Consequences

Two requests on save when a class is started (class, then entry); if the entry fails the retry reuses the started class. The tag color stays in the API/backend but is unused by the SPA; TopTags bars become neutral. Chip no longer accepts a tagColor prop.

> Recorded by openlore decisions on 2026-12-01
> Decision ID: 8755a518


