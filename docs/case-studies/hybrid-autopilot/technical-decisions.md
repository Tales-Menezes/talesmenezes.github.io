# Technical decisions

1. **Investigate the shared dependency.** Repeated failures justified checking the shared provisioning path, using available logs and Microsoft guidance. Diagnosis still required comparison with the installed connector.
2. **Use a supported replacement.** The installed connector was deprecated. A replacement addressed the lifecycle issue and required subsequent functional validation.
3. **Keep remediation targeted.** Retain the established hybrid design and focus on the connector. A provisioning redesign would increase change scope and remained a separate decision.

The rationale reflects the owner’s account. Alternatives are reconstructed for explanation.
