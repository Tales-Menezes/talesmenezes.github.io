# Technical decisions

- **Temporary privilege.** Use an approved, time-limited PIM activation for the administrative work and deactivate it after validation. This limits the privilege window and requires explicit activation at the start.
- **Separate administration sessions.** Keep Exchange Online and Teams PowerShell sessions separate when their authentication contexts conflict. Managing two connections adds overhead and makes each context explicit.
- **Ambiguous destructive requests.** Defer any instruction whose effect is unclear until the authorising party confirms the intended operation. This can delay an individual change and avoids acting beyond scope.

These notes reconstruct decisions described in the case study. Alternatives are explanatory, and no historical ADR identifiers are recorded.
