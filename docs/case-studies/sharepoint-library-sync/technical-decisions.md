# Technical decisions

- **Native configuration.** Reuse the Settings Catalog setting. This keeps the existing delivery mechanism and avoids custom script maintenance.
- **Repair the references.** Update the affected library identifiers in the existing policy. This addresses the migration dependency while preserving the established scope and permissions.
- **Pilot before extending.** Confirm the intended library synchronises on a scoped device first. The pilot limits exposure and provides a direct check of the tested scenario.

This is an explanatory reconstruction of the owner’s decisions and rationale.
