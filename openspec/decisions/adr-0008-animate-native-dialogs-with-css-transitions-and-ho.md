# ADR-0008: Animate native dialogs with CSS transitions and hold the exit in JS before close()

## Status

accepted

**Domains**: 

## Context

Change 67-animaciones: transitions (not keyframes) keep every enter/exit interruptible; @starting-style drives the entry; useModalDialog marks data-closing and waits for transitionend (capped) before dialog.close(), so it works without transition-behavior: allow-discrete. usePresence(open, exitMs) keeps popovers, panels and sheets mounted while they leave. Motion tokens (--ease-out, --ease-drawer, --motion-*) live only in tokens.css, mirrored by EXIT_MS in shared/ui/motion.ts. Reduced motion keeps the global zero-duration rule and skips the JS exit waits.

## Decision

Animate native dialogs with CSS transitions and hold the exit in JS before close()

## Consequences

Sheets and dialogs stay open up to their exit duration after open=false; a parent that mounts a Sheet conditionally must keep it mounted with usePresence until it has left. Tests run with reduced motion by default (setReducedMotion in the matchMedia helper).

> Recorded by openlore decisions on 2026-12-01
> Decision ID: 1e4b6a8f


