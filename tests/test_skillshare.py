import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]


@unittest.skipUnless(shutil.which("skillshare"), "Skillshare CLI required for sync test")
class SkillshareTest(unittest.TestCase):
    def test_example_installs_shared_skills_and_native_agents(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            config = home / ".config/skillshare"
            config.mkdir(parents=True)
            shutil.copyfile(ROOT / "examples/skillshare.yaml", config / "config.yaml")
            (home / "vcs").mkdir()
            (home / "vcs/agent-toolkit").symlink_to(ROOT, target_is_directory=True)
            env = {"HOME": tmp, "XDG_CONFIG_HOME": str(home / ".config"), "PATH": os.environ["PATH"]}
            for host in (".claude", ".codex"):
                (home / host).mkdir()
            for resource in ([], ["agents"], ["extras"]):
                subprocess.run(
                    ["skillshare", "sync", *resource, "-g", "--json"],
                    cwd=home, env=env, check=True, stdout=subprocess.DEVNULL,
                )

            skills = {p.parent.name for p in (ROOT / "skills").glob("*/SKILL.md")}
            skills -= {"team", "lang-template"}
            agents = {p.stem for p in (ROOT / "agents").glob("*.md")}
            for host, extension in ((".claude", "md"), (".codex", "toml")):
                target = home / host
                installed = {p.parent.name for p in (target / "skills").glob("*/SKILL.md")}
                roles = {p.stem for p in (target / "agents").glob(f"*.{extension}") if p.is_file()}
                self.assertEqual(installed, skills, host)
                self.assertEqual(roles, agents, host)
