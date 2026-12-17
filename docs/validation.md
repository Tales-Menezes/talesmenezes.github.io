# Release validation

Run the validator from the repository root. It reads `site/`, the reviewed [site contract](../scripts/site_contract.json) and the sanitised supporting case study Markdown. It does not make external requests. Installation or provisioning of the tools is a separate step.

## Tool versions

| Tool | Version and official source |
| --- | --- |
| Python | [CPython 3.14.0](https://www.python.org/downloads/release/python-3140/). The custom checks use the standard library. |
| Java | [Eclipse Temurin 21.0.9+10](https://github.com/adoptium/temurin21-binaries/releases/tag/jdk-21.0.9%2B10). Use the portable archive for your OS. |
| Nu Html Checker | [26.12.17 (9980b10), upstream release asset 893497548](https://api.github.com/repos/validator/validator/releases/assets/893497548). Request the binary with `Accept: application/octet-stream`. |
| Node.js | [22.22.0](https://nodejs.org/en/download/archive/v22.22.0). Use the official standalone executable or archive. No npm dependencies are required. |

The Nu asset was downloaded and its SHA-256 matched the upstream release metadata. The validator checks the same digest before execution.

```text
f757e39fa53ec0c441e46cdcd10674182d22b83a4da48c93a080909bb72c646c
```

For example, download the pinned jar into a directory outside the repository on Windows:

```powershell
$nu = Join-Path $env:TEMP 'vnu-26.12.17.jar'
curl.exe -fL -H 'Accept: application/octet-stream' 'https://api.github.com/repos/validator/validator/releases/assets/893497548' -o $nu
Get-FileHash -Algorithm SHA256 $nu
python -X utf8 scripts/validate_site.py --site site --vnu-jar $nu --java 'C:\tools\jdk-21.0.9+10-jre\bin\java.exe' --node 'C:\tools\node-v22.22.0-win-x64\node.exe'
```

On Linux, use the corresponding unpacked runtimes:

```bash
nu="/tmp/vnu-26.12.17.jar"
curl -fL -H 'Accept: application/octet-stream' 'https://api.github.com/repos/validator/validator/releases/assets/893497548' -o "$nu"
sha256sum "$nu"
python3 -X utf8 scripts/validate_site.py --site site --vnu-jar "$nu" --java "$HOME/tools/jdk-21.0.9+10-jre/bin/java" --node "$HOME/tools/node-v22.22.0-linux-x64/bin/node"
```

Adjust the executable paths to your unpacked tool locations. Omit `--java` and `--node` if the pinned versions are on PATH. An unavailable tool, a digest mismatch or an unusable validator response fails the run.

## Gates and diagnostics

- **Blocking** errors include Nu HTML/CSS errors and Node JavaScript syntax errors. The custom checks cover internal references and fragments, exact path casing, required metadata and sitemap membership, JSON-LD, the approved SWA rules, shared markup, project cards and filters, the public-file allowlist, the approved CV digest and common credential patterns. The allowlist checks the filesystem, including untracked publishable files. Update it only after approval.
- **Advisory** results include Nu warnings, possible internal identifiers, external links requiring review, and owner review of publication rights and information in PDFs and imagery. The checker does not query external destinations. Credential diagnostics report the type and location without printing the matching value or tool source excerpts.
- **Deployment checks** remain separate. Verify Azure preview routing and cleanup, HTTPS and canonical host behaviour, and the dashboard settings in the [analytics runbook](analytics.md). The local analytics check verifies the first-party script integration and referrer policy. The offline runtime suite covers consent and event handling using browser and Google tag stubs.

Exit `0` means no blocking findings. Exit `1` means the checks ran and found blocking issues. Exit `2` means the input, tooling or invocation prevented complete validation. Fix the tooling and rerun before interpreting an incomplete result as a site failure or pass.

## Automated regression tests

Run both suites from the repository root with the pinned Python and Node runtimes on PATH:

```text
python -B -X utf8 -m unittest discover -s tests -v
node --test tests/analytics.test.mjs
```

Use the portable Node executable by its full path if needed. The Python tests work on temporary site copies and exercise validator checks and CLI exit codes. They stub tool responses where needed, so Java and Nu are unnecessary for the test suites. Run the full validator separately with the pinned tools. The Node suite evaluates the actual site module in an isolated context and intercepts tag loading and events in memory, without a network connection.

## GitHub Actions

The standalone [Validate site workflow](../.github/workflows/validate.yml) runs on pushes to `rebuild/v2` and when a pull request targeting `rebuild/v2` or `main` is opened, updated or reopened. It is also callable from another workflow. The job uses `ubuntu-24.04`, a 10-minute timeout and a token with only `contents: read`. Checkout credential persistence and Node package caching are disabled.

The job verifies the pinned Nu download before running Python unittest, the offline Node analytics suite and the full validator. The local commands above run the same checks with the approved tools. A failed download, checksum mismatch, failed test or non-zero validator exit fails the job. The advisories listed below remain visible in the log for review.

## Azure pull request previews

The [Azure workflow](../.github/workflows/azure-static-web-apps-orange-tree-02f9ffd03.yml) keeps the legacy root upload on pushes to `main`. For same-repository pull requests targeting `main`, opening, updating or reopening the PR calls `validate.yml`. Preview upload requires that job to succeed and checks out the same PR merge SHA used by validation. Azure serves `site/` directly with the frontend build disabled and empty API and output paths. The upload job uses the existing SWA deployment secret and GitHub OIDC. Cleanup uses the deployment secret.

Preview upload and cleanup share a queue for each PR. A close waits for any active upload instead of cancelling it. After validation and queueing, upload checks that the PR is still open and that its head and base match the validated event. Cleanup checks that the PR is still closed, so a queued close can be skipped after reopening. [GitHub Actions concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

### Preview and deliberate failure experiment

1. After approval, open a PR from an owner-controlled test branch in this repository targeting `main`. Ensure the head already contains the preview workflow. Record the production and `main` baselines before opening it.
2. Include a temporary failing assertion in a validation test outside `site/`. Record the failed reusable validation job, the skipped upload and the absence of a new preview in Azure.
3. Remove the failing assertion on the same PR. Record the successful validation and upload. The job summary displays the Azure preview URL and validated SHA. Confirm the URL matches the PR number and that the deployed root serves the rebuild.
4. Check representative pages and assets, the CV, the `/home.html` redirect with HTTP 301, and the custom response with HTTP 404 for missing pages and assets. Confirm analytics stays off on the preview origin after acceptance. Verify production and `main` still match their baselines.

### Cleanup and rollback

Close the PR without merging after its upload has settled. The independent close job runs even if validation or upload failed. Confirm the close job succeeds, Azure removes the PR environment and its URL stops serving the site. Keep the head branch until cleanup is verified. If a preview remains, record the close result and check the Azure environment before retrying cleanup.

The legacy rollback point is `v1.0-baseline` at `b13172b`. At a future authorised cutover, rollback requires the legacy content and the repository-root upload path (`app_location: /`) together, working deployment credentials, and the same production branch, SWA resource and domain bindings. Verify the restored HTTPS site and expected routes. See the [release baseline](evidence/release-baseline.md).

## Accepted baseline

The Windows run against the site at `33124de` checked 12 HTML pages, one stylesheet and two JavaScript files. It returned exit `0` with zero blocking findings and 57 advisories.

| Count | Cause | Disposition |
| --- | --- | --- |
| 42 | Nu reports explicit `role="list"` on unordered lists. | Retain as advisory. Review alongside ordered lists in a future accessibility check before changing shared markup. |
| 7 | Nu reports explicit `role="list"` on ordered lists. | Retain as advisory pending that accessibility check. |
| 6 | Nu reports no heading inside the case study article. | Review the existing heading and article labelling together before deciding on structural changes. |
| 1 | Links to four external hosts were inventoried. | Review signed-out links separately before release. |
| 1 | PDFs, imagery and publication rights require owner review. | Keep owner approval in the release checklist. |
