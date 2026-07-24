# NOTES.md

## Summary of changes

Fixed SQL `AND`/`OR` precedence so status, priority, and assignee filters work. Removed artificial `Thread.sleep` (~1s latency) and moved pagination to the database. Added CRUD REST endpoints with validation, Lombok, SLF4J logging, exception handling, `/stats`, `/assignees`, and `PATCH .../status`. Frontend: debounced search, page reset on filter change, collapsible create form, confirm modal, toasts, stats bar, inline status updates. Added full mobile responsiveness — card grid replaces table on phones, smaller typography, 2-column filter grid, bottom-sheet modal, safe-area padding, and water-drop ripple taps via `RippleSurface`. Desktop keeps the table layout.

## What I chose not to change

No auth, Docker, or persistent DB swap. Did not rewrite Vite/React architecture. Oracle PL/SQL stays a reference artifact (logic updated). No full automated test suite — kept diff focused.

## Biggest remaining risk

Native SQL with nullable params can regress if parentheses are edited. No integration tests guard it. Soft-deleted tasks have no archive view. Ripple/form animations rely on CSS — worth smoke-testing on real iOS/Android devices.

## Tools / AI used

Used Cursor/Claude to map bugs, draft the repository fix and service layer, scaffold React components, and build the mobile layout. Verified fixes via curl and browser (desktop + narrow viewport). Adjusted pagination, filters, and responsive breakpoints manually.
