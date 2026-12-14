# Validation methodology

Treat the intended state, attempted action and observed state as three distinct records. Compare a fresh read of the affected service with the authorised outcome. Investigate mismatches before closing a finding, and hand over unresolved exceptions with their status and next action.

Synthetic example: `resource-demo-a` is expected to have `owner-demo-a`. A fresh observation of `owner-demo-b` is an exception even if the change command reported success. A subsequent read showing `owner-demo-a` demonstrates the expected state for that synthetic item.

The owner reported post-execution comparison, corrections and residual exception handover. The work addressed assigned activities; the validation scope did not cover organisation-wide compliance.
