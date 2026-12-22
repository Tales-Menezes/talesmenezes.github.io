# Release validation

Run the validator from the repository root. It reads `site/`, the reviewed [site contract](../scripts/site_contract.json) and the sanitised supporting case study Markdown. It does not make external requests. Installation or provisioning of the tools is a separate step.

## Tool versions

| Tool | Version and official source |
| --- | --- |
| Python | [CPython 3.14.0](https://www.python.org/downloads/release/python-3140/). The custom checks use the standard library. |
| Java | [Eclipse Temurin 21.0.9+10](https://github.com/adoptium/temurin21-binaries/releases/tag/jdk-21.0.9%2B10). Use the portable archive for your OS. |
| Nu Html Checker | [26.12.22 (fa7043e), official npm tarball](https://registry.npmjs.org/vnu-jar/-/vnu-jar-26.12.22.tgz). Use the bundled `package/build/dist/vnu.jar`. |
| Node.js | [22.22.0](https://nodejs.org/en/download/archive/v22.22.0). Use the official standalone executable or archive. No npm dependencies are required. |

Verify the pinned tarball before extracting the JAR. The SHA-512 below is the hexadecimal equivalent of `dist.integrity` in the [versioned npm metadata](https://registry.npmjs.org/vnu-jar/26.12.22). Extract the single JAR directly from the archive. The validator repeats the JAR SHA-256 check before execution.

Run from the repository root in Bash on Linux or Git Bash on Windows with the pinned runtimes on PATH.

```bash
(
  set -euo pipefail
  nu_dir="$(mktemp -d)"
  (
    cd "$nu_dir"
    curl --disable --fail --silent --show-error --location --retry 3 \
      --proto '=https' --proto-redir '=https' \
      --output vnu-jar-26.12.22.tgz \
      https://registry.npmjs.org/vnu-jar/-/vnu-jar-26.12.22.tgz
    echo 'db0403776289bb1e62b6f83087e7f5b8d0fc9702c71617ce80b2fc4eb5f380ac6be1ead29d3bc9a228e9f93c969b6a6371dd73a1f8f8bc76859a3404716db9e9  vnu-jar-26.12.22.tgz' | sha512sum --check --strict
    tar -xOzf vnu-jar-26.12.22.tgz -- package/build/dist/vnu.jar > vnu-26.12.22.jar
    echo '8698214009140805a6eecaebd0f978489814c7c7def7948fcbfa7fa4913c089b  vnu-26.12.22.jar' | sha256sum --check --strict
  )
  python -B -X utf8 scripts/validate_site.py --site site --vnu-jar "$nu_dir/vnu-26.12.22.jar"
)
```

If Java or Node.js is outside PATH, pass its unpacked executable path with `--java` or `--node`. An unavailable tool, a digest mismatch or an unusable validator response fails the run.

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

The job verifies the pinned Nu tarball, extracts the JAR without installing the npm package, and verifies the JAR before running Python unittest, the offline Node analytics suite and the full validator. The local commands above run the same checks with the approved tools. A failed download, checksum mismatch, failed test or non-zero validator exit fails the job. The advisories listed below remain visible in the log for review.

## Azure pull request previews

The [Azure workflow](../.github/workflows/azure-static-web-apps-orange-tree-02f9ffd03.yml) calls `validate.yml` on pushes to `main`. Production upload requires validation to pass and checks out the same event SHA. For same-repository pull requests targeting `main`, opening, updating or reopening the PR calls the same validator on the PR merge SHA. Preview upload requires validation to pass and checks out that SHA. Both uploads serve `site/` directly with the frontend build disabled and empty API and output paths. Upload and preview cleanup use the existing SWA deployment secret and masked GitHub OIDC tokens.

Preview upload and cleanup share a queue for each PR. A close waits for any active upload instead of cancelling it. After validation and queueing, upload checks that the PR is still open and that its head and base match the validated event. Cleanup checks that the PR is still closed, so a queued close can be skipped after reopening. [GitHub Actions concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

### Preview and deliberate failure experiment

1. After approval, open a PR from an owner-controlled test branch in this repository targeting `main`. Ensure the head already contains the preview workflow. Record the production and `main` baselines before opening it.
2. Include a temporary failing assertion in a validation test outside `site/`. Record the failed reusable validation job, the skipped upload and the absence of a new preview in Azure.
3. Remove the failing assertion on the same PR. Record the successful validation and upload. The job summary displays the Azure preview URL and validated SHA. Confirm the URL matches the PR number and that the deployed root serves the rebuild.
4. Check representative pages and assets, the CV, the `/home.html` redirect with HTTP 301, and the custom response with HTTP 404 for missing pages and assets. Confirm analytics stays off on the preview origin after acceptance. Verify production and `main` still match their baselines.

### Preview cleanup

Close the PR without merging after its upload has settled. The independent close job runs even if validation or upload failed. Confirm the close job succeeds, Azure removes the PR environment and its URL stops serving the site. Keep the head branch until cleanup is verified. If a preview remains, record the close result and check the Azure environment before retrying cleanup.

### Production rollback

Before cutover, confirm an authorised maintainer can merge a rollback PR under the `main` protection rules, including any required checks, and that GitHub OIDC and the existing SWA secret can deploy to the production app. Keep the same resource and domain bindings. Record the last good deployment and ensure earlier production uploads have finished before rolling back. See the [release baseline](evidence/release-baseline.md).

For an authorised rollback, start from a clean checkout and paste this entire block into Git Bash. It restores the tagged tree and replaces its workflow with a pinned, production-only root upload. The staged comparison and the workflow compare against the same immutable legacy commit, excluding only the replacement workflow.

```bash
set -e
cd "$(git rev-parse --show-toplevel)"
test -z "$(git status --porcelain)"
git fetch origin main tag v1.0-baseline
legacy=b13172b62f8d14635444363fe098728def12fe16
test "$(git rev-parse 'v1.0-baseline^{commit}')" = "$legacy"
git switch -c rollback/v1-baseline origin/main
workflow=.github/workflows/azure-static-web-apps-orange-tree-02f9ffd03.yml
git restore --source="$legacy" --staged --worktree -- .
cat > "$workflow" <<'YAML'
name: Azure Static Web Apps legacy recovery
on:
  push:
    branches: [main]
permissions: {}
jobs:
  restore_production:
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          ref: ${{ github.sha }}
          persist-credentials: false
          fetch-depth: 0
      - name: Verify the tagged legacy tree before uploading the root
        shell: bash
        run: |
          git diff --exit-code b13172b62f8d14635444363fe098728def12fe16 -- . \
            ':(exclude).github/workflows/azure-static-web-apps-orange-tree-02f9ffd03.yml'
          test -z "$(git ls-files --others)"
      - name: Get masked GitHub OIDC token
        id: idtoken
        uses: actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3 # v9.0.0
        with:
          result-encoding: string
          script: |
            const token = await core.getIDToken();
            core.setSecret(token);
            return token;
      - name: Restore legacy production
        uses: Azure/static-web-apps-deploy@4d27395796ac319302594769cfe812bd207490b1 # v1 branch
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN_ORANGE_TREE_02F9FFD03 }}
          github_id_token: ${{ steps.idtoken.outputs.result }}
          action: upload
          production_branch: main
          app_location: /
          api_location: ''
          output_location: ''
          skip_app_build: true
YAML
git add -- "$workflow"
git diff --cached --exit-code "$legacy" -- . ":(exclude)$workflow"
test -z "$(git ls-files --others)"
git diff --cached --check
git commit -m "revert: restore legacy portfolio deployment"
git push -u origin rollback/v1-baseline
```

Open the rollback PR against `main`. Verify its tree against the legacy commit with the comparison above before merging through the approved process. The rollback workflow runs on the resulting `main` push. If the legacy tree check or upload fails, retain the run evidence and stop. After success, verify legacy content at `/`, `/home.html` and `/projects.html`, plus apex HTTPS and the `www` redirect. Record the deployed SHA.

## Accepted baseline

The Windows run against the site at `33124de` checked 12 HTML pages, one stylesheet and two JavaScript files. It returned exit `0` with zero blocking findings and 57 advisories.

| Count | Cause | Disposition |
| --- | --- | --- |
| 42 | Nu reports explicit `role="list"` on unordered lists. | Retain as advisory. Review alongside ordered lists in a future accessibility check before changing shared markup. |
| 7 | Nu reports explicit `role="list"` on ordered lists. | Retain as advisory pending that accessibility check. |
| 6 | Nu reports no heading inside the case study article. | Review the existing heading and article labelling together before deciding on structural changes. |
| 1 | Links to four external hosts were inventoried. | Review signed-out links separately before release. |
| 1 | PDFs, imagery and publication rights require owner review. | Keep owner approval in the release checklist. |
