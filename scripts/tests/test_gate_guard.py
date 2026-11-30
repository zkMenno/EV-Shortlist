"""Tests for scripts/gate_guard.py (T-121). Run: python3 -m unittest discover -s scripts/tests"""
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import gate_guard as g  # noqa: E402

CFG = g.load_config((Path(__file__).resolve().parents[2] / "config" / "gate-files.yaml").read_text())


class Matcher(unittest.TestCase):
    def test_globs(self):
        self.assertTrue(g.matches(".github/workflows/ci.yml", [".github/workflows/**"]))
        self.assertTrue(g.matches("AGENTS.md", ["**/AGENTS.md"]))
        self.assertTrue(g.matches("apps/web/AGENTS.md", ["**/AGENTS.md"]))
        self.assertTrue(g.matches("pipeline/ev_pipeline/qa/qa_thresholds.yaml", ["pipeline/**/qa*.yaml"]))
        self.assertTrue(g.matches("apps/web/playwright.config.ts", ["**/playwright.config.*"]))
        self.assertFalse(g.matches("apps/web/src/app/page.tsx", CFG["gate_files"]))
        self.assertFalse(g.matches("docs/spec/launch-scope.md", CFG["gate_files"]))

    def test_config_parses(self):
        self.assertIn(CFG["mode"], {"off", "observe", "enforce"})
        self.assertEqual(CFG["escape_label"], "gate-ok")
        self.assertIn("REVIEW.md", CFG["gate_files"])
        self.assertIn("\\.skip\\(", CFG["weakening_patterns"])
        for gated in ("pipeline/uv.lock", "scripts/merge_ready.py", "scripts/merge_ready.sh", "scripts/claim_check.py"):
            self.assertTrue(g.matches(gated, CFG["gate_files"]), f"{gated} must be gated")


class Judge(unittest.TestCase):
    def j(self, changed, deleted=(), added=None, body="", labels=()):
        return g.judge(list(changed), list(deleted), added or {}, CFG, body, list(labels))

    def test_gate_only_is_fine(self):
        self.assertEqual(self.j(["REVIEW.md", ".github/workflows/ci.yml"]).problems, [])

    def test_code_only_is_fine(self):
        self.assertEqual(self.j(["apps/web/src/a.ts"]).problems, [])

    def test_mixed_is_flagged(self):
        v = self.j(["apps/web/src/a.ts", "apps/web/playwright.config.ts"])
        self.assertEqual(len(v.problems), 1)
        self.assertIn("Split the gate change", v.problems[0])

    def test_escape_label(self):
        self.assertEqual(self.j(["apps/web/src/a.ts", "AGENTS.md"], labels=["gate-ok"]).problems, [])

    def test_deleted_test_needs_marker(self):
        self.assertEqual(len(self.j(["pipeline/tests/test_x.py"], deleted=["pipeline/tests/test_x.py"]).problems), 1)
        self.assertEqual(self.j(["pipeline/tests/test_x.py"], deleted=["pipeline/tests/test_x.py"],
                                body="Test-change: replaced by test_y").problems, [])

    def test_skip_and_sleep_flagged(self):
        added = {"apps/web/e2e/hero.spec.ts": ["  test.skip('flaky', () => {})"],
                 "pipeline/tests/test_a.py": ["    time.sleep(2)"]}
        self.assertEqual(len(self.j(list(added), added=added).problems), 2)

    def test_skip_outside_tests_ignored(self):
        added = {"apps/web/src/list.ts": ["items.skip(1)"]}
        self.assertEqual(self.j(list(added), added=added).problems, [])


class Marker(unittest.TestCase):
    def test_template_comment_is_not_a_marker(self):
        from gate_guard import has_marker
        body = '<!-- If you removed a test, add a line starting "Test-change:" with the reason. -->'
        self.assertFalse(has_marker(body, "Test-change:"))
        self.assertFalse(has_marker("Test-change:", "Test-change:"))
        self.assertTrue(has_marker(body + "\nTest-change: flaky fixture replaced", "Test-change:"))


class NoRenames(unittest.TestCase):
    """T-190: git diff --no-renames catches renaming a gate or test file to a non-gate path."""

    def _run_rename_case(self, src: str, dst: str) -> subprocess.CompletedProcess[str]:
        repo_root = Path(__file__).resolve().parents[2]
        with tempfile.TemporaryDirectory() as d:
            td = Path(d)
            (td / "scripts").mkdir()
            (td / "config").mkdir()
            (td / "pipeline/tests").mkdir(parents=True)
            (td / "docs").mkdir()
            shutil.copy2(repo_root / "scripts/gate_guard.py", td / "scripts/gate_guard.py")
            shutil.copy2(repo_root / "config/gate-files.yaml", td / "config/gate-files.yaml")
            (td / "pipeline/uv.lock").write_text("lock = 1\n" * 50, encoding="utf-8")
            (td / "pipeline/tests/test_a.py").write_text("def test_ok():\n    assert True\n" * 20, encoding="utf-8")
            (td / "docs/.keep").write_text("", encoding="utf-8")

            def git(*args: str) -> str:
                return subprocess.run(["git", *args], cwd=td, check=True, capture_output=True, text=True).stdout.strip()

            git("init", "-q")
            git("config", "user.email", "test@example.com")
            git("config", "user.name", "Test")
            git("add", ".")
            git("commit", "-q", "-m", "base")
            base = git("rev-parse", "HEAD")

            git("checkout", "-q", "-b", "rename-branch")
            git("mv", src, dst)
            git("commit", "-q", "-m", "rename")
            head = git("rev-parse", "HEAD")
            clean_env = {k: v for k, v in os.environ.items() if k not in {"GITHUB_STEP_SUMMARY", "PR_BODY", "PR_LABELS"}}
            return subprocess.run(
                [sys.executable, str(td / "scripts/gate_guard.py"), base, head],
                cwd=td,
                env=clean_env,
                capture_output=True,
                text=True,
            )

    def test_gate_file_rename_is_blocked(self):
        r = self._run_rename_case("pipeline/uv.lock", "docs/moved.lock")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("pipeline/uv.lock", r.stdout)
        self.assertIn("Split the gate change", r.stdout)

    def test_test_file_rename_out_of_tests_is_blocked(self):
        r = self._run_rename_case("pipeline/tests/test_a.py", "docs/moved.txt")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("pipeline/tests/test_a.py", r.stdout)
        self.assertIn("Test files deleted", r.stdout)


if __name__ == "__main__":
    unittest.main()
