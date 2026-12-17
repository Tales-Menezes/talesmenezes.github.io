"""Regression tests for the local validator using disposable copies of the site."""

from contextlib import redirect_stderr, redirect_stdout
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts import validate_site


ROOT = Path(__file__).resolve().parents[1]
VALIDATOR = ROOT / "scripts" / "validate_site.py"
CONTRACT = ROOT / "scripts" / "site_contract.json"
NESTED = "projects/azure-portfolio.html"


class ValidationTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.workspace = Path(temporary.name)
        self.site = self.workspace / "site"
        self.supporting_docs = self.workspace / "case-studies"
        shutil.copytree(ROOT / "site", self.site)
        shutil.copytree(ROOT / "docs" / "case-studies", self.supporting_docs)
        self.contract = validate_site.strict_json(CONTRACT.read_text(encoding="utf-8"))

    def replace(self, path, old, new):
        file = self.site / path
        source = file.read_text(encoding="utf-8")
        self.assertIn(old, source, path)
        file.write_text(source.replace(old, new, 1), encoding="utf-8")

    def check_site(self):
        validation = validate_site.Validation(self.site, self.contract)
        output = io.StringIO()
        with redirect_stdout(output):
            validation.run(self.supporting_docs)
        return validation, output.getvalue()

    def assert_detects(self, *messages):
        validation, output = self.check_site()
        self.assertGreater(validation.errors, 0, output)
        for message in messages:
            self.assertIn(message, output)
        return output

    def test_baseline_has_no_blocking_findings(self):
        validation, output = self.check_site()
        self.assertEqual(validation.errors, 0, output)
        self.assertEqual(len(validation.documents), 12)
        self.assertEqual(len(validation.indexable), 10)

    def test_valid_nested_page_asset_and_fragment_references(self):
        self.replace(NESTED, "</main>", """
            <p><a href="../about.html#main-content">About</a>
                <a href="./azure-portfolio.html#overview">Overview</a></p>
            <img src="../favicon.svg" srcset="../favicon.svg 1x, /favicon.svg 2x" alt="TM">
        </main>""")
        validation, output = self.check_site()
        self.assertEqual(validation.errors, 0, output)

    def test_multi_category_cards_are_counted_once(self):
        validation, output = self.check_site()
        cards = [element for element in validation.documents["projects.html"].elements
                 if "data-project-id" in element.attrs]
        self.assertEqual(len(cards), 6)
        governance = next(card for card in cards if card.attrs["data-project-id"] == "m365-governance")
        self.assertCountEqual(
            [item.attrs["data-category"] for item in governance.elements() if "data-category" in item.attrs],
            ["identity-security", "automation", "modern-workplace"],
        )
        self.assertEqual(validation.errors, 0, output)

    def test_case_mismatch_is_rejected_even_on_case_insensitive_filesystems(self):
        self.replace(NESTED, 'href="/about.html"', 'href="/About.html"')
        self.assert_detects("incorrect path casing", "Use about.html.")

    def test_missing_fragment_is_reported(self):
        self.replace(NESTED, 'href="#overview"', 'href="#Overview"')
        self.assert_detects("Fragment is missing from projects/azure-portfolio.html")

    def test_missing_asset_is_reported(self):
        self.replace(NESTED, 'href="/favicon.svg"', 'href="/missing.svg"')
        self.assert_detects("Local reference is missing.")

    def test_missing_css_asset_is_reported(self):
        stylesheet = self.site / "assets/css/styles.css"
        with stylesheet.open("a", encoding="utf-8") as stream:
            stream.write('\nbody { background-image: url("../images/missing.svg"); }\n')
        self.assert_detects("assets/css/styles.css:", "Local reference is missing.")

    def test_duplicate_canonical_is_reported(self):
        canonical = '<link rel="canonical" href="https://talesmenezes.com/about.html">'
        self.replace("about.html", canonical, canonical * 2)
        self.assert_detects("Check the absolute production canonical URL.")

    def test_noindex_page_in_sitemap_is_rejected(self):
        self.replace("sitemap.xml", "</urlset>",
                     "<url><loc>https://talesmenezes.com/privacy.html</loc></url></urlset>")
        self.assert_detects("Sitemap entries must match the indexable production canonicals")

    def test_broken_person_json_ld_is_reported(self):
        self.replace("about.html", '"@type": "Person",', '"@type": "Person", "@type": "Person",')
        self.assert_detects("Invalid JSON-LD.")

    def test_robots_must_reference_production_sitemap(self):
        self.replace("robots.txt", "https://talesmenezes.com/sitemap.xml", "https://example.invalid/sitemap.xml")
        self.assert_detects("Expected unrestricted crawling and the production sitemap URL.")

    def test_swa_config_rejects_redirect_loops(self):
        self.replace("staticwebapp.config.json", '"redirect": "/"', '"redirect": "/home.html"')
        self.assert_detects("Only the approved legacy 301 and custom 404 rewrite are allowed.")

    def test_swa_loop_is_detected_even_if_added_to_contract(self):
        self.contract["routing"]["routes"][0]["redirect"] = "/home.html"
        self.replace("staticwebapp.config.json", '"redirect": "/"', '"redirect": "/home.html"')
        self.assert_detects("A redirect shadows a public route, chains or loops")

    def test_shared_cookie_preferences_link_is_required(self):
        self.replace(NESTED, 'href="/privacy.html#cookie-preferences"', 'href="/privacy.html"')
        self.assert_detects("Check the shared Cookie preferences and GitHub footer links.")

    def test_third_party_script_is_rejected(self):
        self.replace(NESTED, "</head>", '<script src="https://example.invalid/track.js"></script></head>')
        self.assert_detects("Page assets must be local or embedded.", "Use only the approved first-party scripts")

    def test_wrong_category_count_is_reported(self):
        self.replace("projects.html", "Automation (4)", "Automation (5)")
        self.assert_detects("Check project filter labels, counts, order and default selection.")

    def test_wrong_membership_is_reported(self):
        self.replace("projects.html", 'data-category="cloud-infrastructure"', 'data-category="identity-security"')
        self.assert_detects("Check categories for azure-portfolio.")

    def test_featured_order_is_checked(self):
        self.replace("index.html", 'data-project-id="azure-portfolio"', 'data-project-id="telephony-provisioning"')
        self.assert_detects("Check the approved project count, unique IDs and card order.")

    def test_unapproved_public_file_is_reported(self):
        (self.site / "assets" / "documents" / "fixture-draft.txt").write_text("test fixture", encoding="utf-8")
        self.assert_detects("site/assets/documents/: error: Unapproved file")

    def test_credential_findings_do_not_print_values(self):
        sample = "ghp_" + "SyntheticTestOnly" * 3
        self.replace("about.html", "</body>", f"<!-- {sample} --></body>")
        output = self.assert_detects("Possible provider access token")
        self.assertNotIn(sample, output)

    def test_possible_internal_identifier_is_advisory(self):
        (self.supporting_docs / "review.md").write_text("Tenant ID: fixture-id-0001\n", encoding="utf-8")
        validation, output = self.check_site()
        self.assertIn("warning: Review a possible internal identifier", output)
        self.assertEqual(validation.errors, 0, output)

    def cli_args(self, jar):
        return [
            "--site", str(self.site), "--supporting-docs", str(self.supporting_docs), "--vnu-jar", str(jar),
        ]

    def run_cli_with_stubs(self, nu_messages=(), *, missing_node=False):
        jar = self.workspace / "stub.jar"
        jar.write_bytes(b"inert test fixture")
        self.contract["tools"]["nu_sha256"] = validate_site.digest(jar)
        contract_file = self.workspace / "site_contract.json"
        contract_file.write_text(json.dumps(self.contract), encoding="utf-8")

        def execute(args, *, source=None):
            if args == ["node", "--version"]:
                if missing_node:
                    raise validate_site.ToolError("node could not run. Check its path and permissions.")
                return subprocess.CompletedProcess(args, 0, "v" + self.contract["tools"]["node_version"], "")
            if args == ["java", "-version"]:
                version = self.contract["tools"]["java_version"]
                return subprocess.CompletedProcess(args, 0, "", f'openjdk version "{version}"')
            if args[:3] == ["java", "-jar", str(jar)]:
                self.assertEqual(sum(path.endswith(".html") for path in args), 12)
                self.assertTrue(any(path.endswith("styles.css") for path in args))
                returncode = int(any(message["type"] == "error" for message in nu_messages))
                return subprocess.CompletedProcess(args, returncode, "", json.dumps({"messages": nu_messages}))
            self.assertIn(args, [["node", "--input-type=commonjs", "--check", "-"],
                                 ["node", "--input-type=module", "--check", "-"]])
            self.assertTrue(source)
            return subprocess.CompletedProcess(args, 0, "", "")

        argv = [str(VALIDATOR), *self.cli_args(jar), "--contract", str(contract_file)]
        output = io.StringIO()
        with patch.object(sys, "argv", argv), patch.object(validate_site, "execute", side_effect=execute) as tool, \
                redirect_stdout(output), redirect_stderr(output):
            result = validate_site.main()
        return result, output.getvalue(), tool.call_count

    def test_cli_pass_exit_and_both_language_validators_run(self):
        code, output, calls = self.run_cli_with_stubs()
        self.assertEqual(code, 0, output)
        self.assertEqual(calls, 5)
        self.assertIn("0 blocking findings", output)

    def test_cli_blocking_exit_and_tool_source_excerpt_is_redacted(self):
        sample = "ghp_" + "SyntheticTestOnly" * 3
        self.replace("index.html", "</body>", f"<!-- {sample} --></body>")
        messages = [{"type": "error", "url": (self.site / "index.html").as_uri(), "lastLine": 1,
                     "message": f"Unexpected value {sample}", "extract": sample}]
        code, output, calls = self.run_cli_with_stubs(messages)
        self.assertEqual(code, 1, output)
        self.assertEqual(calls, 5)
        self.assertIn("2 blocking findings", output)
        self.assertNotIn(sample, output)

    def test_cli_missing_node_returns_tooling_exit(self):
        code, output, calls = self.run_cli_with_stubs(missing_node=True)
        self.assertEqual(code, 2, output)
        self.assertEqual(calls, 1)
        self.assertIn("node could not run", output)

    def test_cli_missing_nu_artifact_returns_tooling_exit(self):
        result = subprocess.run(
            [sys.executable, "-B", "-X", "utf8", str(VALIDATOR),
             *self.cli_args(self.workspace / "missing.jar")],
            capture_output=True, encoding="utf-8", timeout=20, check=False,
        )
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("Supply the checksum-verified Nu artifact", result.stderr)


if __name__ == "__main__":
    unittest.main()
