# ADR-0010: Sheets with a footer keep the header and footer fixed and scroll only the body; the entry form submits from the footer with the form attribute

## Status

accepted

**Domains**: entries

## Context

Issue #66 asks for a maximum height on the new-entry sheet and dialog with «Guardar» always visible. The Sheet already had a footer slot, so a footer now turns the dialog into header / scrolling body / fixed footer; the save button lives in that footer outside the <form> and targets it with form={id}. Phrase fields become one-row textareas with field-sizing: content and a useAutoGrow fallback for browsers without it (Safari on iOS 18).

## Decision

Sheets with a footer keep the header and footer fixed and scroll only the body; the entry form submits from the footer with the form attribute

## Consequences

Every Sheet with a footer (also the filters sheet) keeps its header in view. EntryForm no longer renders its own save buttons: NewEntrySheet passes EntryFormFooter to the Sheet footer.

> Recorded by openlore decisions on 2026-12-01
> Decision ID: 722b74f9


