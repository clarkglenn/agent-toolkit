import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


HELPER = Path(__file__).resolve().parents[1] / "skills/toolkit-init/scripts/catalog.py"


class CatalogTest(unittest.TestCase):
    def test_catalog_survives_git_init_and_is_shared_only_by_linked_worktrees(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            project = root / "main checkout" / "sample"
            project.mkdir(parents=True)
            home = root / "user"
            env = dict(os.environ, HOME=str(home), GIT_CONFIG_NOSYSTEM="1")

            def catalog(path):
                output = subprocess.check_output([sys.executable, HELPER], cwd=path, env=env)
                return Path(os.fsdecode(output).rstrip("\n"))

            def git(*args):
                return subprocess.check_output(["git", *args], cwd=project, env=env)

            before = catalog(project)
            self.assertTrue(before.is_relative_to(home))
            self.assertEqual(before.stat().st_mode & 0o777, 0o700)
            plan = before / "PLAN.md"
            plan.write_text("- [ ] First task\n")

            git("init", "--quiet")
            git("-c", "user.name=Test", "-c", "user.email=test@example.test",
                "-c", "commit.gpgSign=false", "commit", "--quiet", "--allow-empty", "-m", "Start")
            lane = root / "task lane"
            git("worktree", "add", "--quiet", "--detach", str(lane))
            (lane / "src").mkdir()
            self.assertEqual(catalog(project), before)
            self.assertEqual(catalog(lane / "src"), before)
            (catalog(lane) / "PLAN.md").write_text("- [x] First task\n")
            self.assertEqual(plan.read_text(), "- [x] First task\n")
            git("add", "-A")
            self.assertEqual(git("status", "--porcelain"), b"")
            self.assertEqual(git("-C", str(lane), "status", "--porcelain"), b"")

            other = root / "other" / "sample"
            other.parent.mkdir()
            git("clone", "--quiet", str(project), str(other))
            self.assertNotEqual(catalog(other), before)
            self.assertFalse((catalog(other) / "PLAN.md").exists())
