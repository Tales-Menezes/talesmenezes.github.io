# Phase 5.2a release baseline

Repository snapshot taken on 17 December 2026, before adding this record. Phase 5.1 is accepted. The Phase 4 design and content freeze remains in effect, including the approved analytics exception. See the [project specification](../PROJECT_SPEC.md), [content specification](../CONTENT_SPEC.md) and [analytics runbook](../analytics.md).

## Verified repository evidence

`rebuild/v2` was checked out with a clean working tree and index. The local branches and their tracking refs matched the live GitHub refs returned by `git ls-remote`.

| Branch | Local commit | GitHub commit |
| --- | --- | --- |
| `rebuild/v2` | `74ecb38efe5574c0f4a2a82b2a24a4d363ebdc45` | `74ecb38efe5574c0f4a2a82b2a24a4d363ebdc45` |
| `main` | `b13172b62f8d14635444363fe098728def12fe16` | `b13172b62f8d14635444363fe098728def12fe16` |

The annotated `v1.0-baseline` tag matches locally and on GitHub. Its tag object is `99ec3198e3736ddc9ba9790a97d866f7c80d4ade` and it points to `b13172b62f8d14635444363fe098728def12fe16`. The legacy site files and deployment workflow match `main`. The public CV, analytics module and privacy page are tracked on `rebuild/v2`.

The [Azure Static Web Apps workflow](../../.github/workflows/azure-static-web-apps-orange-tree-02f9ffd03.yml) uploads on pushes to `main` and when PRs targeting `main` open, synchronise or reopen. It runs on `ubuntu-latest` and uses `actions/checkout@v3`, `actions/github-script@v6` and `Azure/static-web-apps-deploy@v1`. The upload job requests `contents: read` and `id-token: write` and passes a GitHub OIDC token and a deployment token stored in a GitHub secret. The separate PR-close job calls `action: close` without explicit authentication inputs. Preview cleanup still needs validation. The workflow has no independent pre-upload validation gate.

The workflow publishes the repository root (`app_location: /`), with blank API and output paths and `skip_app_build: true`. The intended deployment root is `site/`, as set out in [ADR-004](../decisions/004-shared-components.md). A preview using the current path still serves the legacy homepage at `/`.

**Rollback baseline.** The tagged legacy commit passed its [GitHub deployment run](https://github.com/Tales-Menezes/talesmenezes.github.io/actions/runs/23167550931). Recovery depends on restoring the legacy files and the repository-root workflow together, maintaining working GitHub deployment authentication and production-branch binding, and retaining the existing Static Web Apps resource and domain bindings. Confirm the live deployed commit before cutover and verify the restored site and HTTPS after any rollback.

## Owner-supplied infrastructure audit, 16 December 2026

| Area | Reported finding |
| --- | --- |
| Hosting | Azure Static Web Apps `talesmenezes-site` in `rg-network`, Free tier. Production branch `main`. Current application location `/`, with `site/` intended for the rebuild. |
| Deployment | GitHub deployment authorisation. Preview environments and configuration file changes enabled. |
| Registration | AWS Route 53 remains the registrar. Registration expires on 9 April 2027. The owner enabled auto-renew and transfer lock. |
| Authoritative DNS | Azure DNS. The apex A alias targets the static web app. The `www` CNAME points to `talesmenezes.com`. |
| HTTP and HTTPS | The HTTP apex returned `301` to HTTPS. The HTTPS apex and Azure default HTTPS hostname returned `200`. HTTPS on `www` failed certificate hostname validation. Remediation is deferred to Phase 5.5. |

## Owner-supplied cost evidence

| Basis | Item | Amount |
| --- | --- | --- |
| Actual | Azure DNS, October to mid-December 2026 | £0.94 |
| Forecast | Azure DNS, October–December 2026 | £1.14 |
| Historical invoice | AWS, March 2026. Registration $15.00, Route 53 $0.50 and tax $3.10 | $18.60 total |
| Annual estimate | Azure DNS | £4.56 |
| Annual estimate | Domain registration, including historical tax | $18 |

The supplied Azure cost analysis showed no separate Static Web Apps charge. The quarterly forecast and the actuals cover overlapping periods. The annual figures are estimates, and the March AWS invoice records historical charges.

## Outstanding release checks

- Confirm the deployed production SHA. Validate upload from `site/`, preview cleanup and rollback before production cutover. Preview enablement alone does not establish successful cleanup.
- Resolve and verify `www` HTTPS in Phase 5.5. Recheck apex HTTPS and legacy routing after the cutover.
- Confirm the intended GA4 destination and disabled history-based page views as recorded in the [analytics runbook](../analytics.md).
