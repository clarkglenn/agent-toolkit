"""Verify the toolkit with Python 3.9+, Git and PyYAML (python3 -m pip install PyYAML)."""

from pathlib import Path
import re
import subprocess
import sys

try:
    import yaml
except ImportError:
    sys.exit("Install PyYAML in the active environment with python3 -m pip install PyYAML")


ROOT = Path(__file__).resolve().parents[1]


def read_frontmatter(path):
    if not path.is_file():
        sys.exit(f"Missing entry point: {path}")
    text = path.read_text(encoding="utf-8")
    match = re.match(r"^---[ \t]*\n(.*?)^---[ \t]*\n", text, re.MULTILINE | re.DOTALL)
    if not match or not text[match.end():].strip():
        sys.exit(f"{path}: expected YAML frontmatter followed by instructions")
    try:
        fields = yaml.safe_load(match[1])
    except yaml.YAMLError as error:
        sys.exit(f"{path}: {error}")
    if not isinstance(fields, dict):
        sys.exit(f"{path}: expected a YAML mapping")
    for key in ("name", "description"):
        if not isinstance(fields.get(key), str) or not fields[key].strip():
            sys.exit(f"{path}: missing or empty {key}")
    return fields


def check_entries(paths, kind):
    seen = {}
    for path in paths:
        fields = read_frontmatter(path)
        name = fields["name"]
        if name in seen:
            sys.exit(f"Duplicate {kind} name {name!r} in {seen[name]} and {path}")
        seen[name] = path
        if kind == "skill":
            if len(name) > 64 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
                sys.exit(f"{path}: invalid skill name {name!r}")
            if len(fields["description"]) > 1024:
                sys.exit(f"{path}: skill description exceeds 1024 characters")
    if not seen:
        sys.exit(f"No {kind} entries found")
    for name, path in seen.items():
        expected = path.parent.name if kind == "skill" else path.stem
        if name != expected:
            sys.exit(f"{path}: expected name {expected!r}, found {name!r}")
    print(f"Checked {len(seen)} {kind} definitions.", flush=True)


def main():
    # Check the disabled templates too, so they can be enabled by editing .skillignore.
    skills = sorted(
        folder / "SKILL.md"
        for folder in (ROOT / "skills").iterdir()
        if folder.is_dir() and not folder.name.startswith(".")
    )
    check_entries(skills, "skill")
    check_entries(sorted((ROOT / "agents").glob("*.md")), "agent")
    for args in (["scripts/render-codex-agents.py", "--check"],
                 ["-B", "-m", "unittest", "discover", "-s", "tests"]):
        result = subprocess.run([sys.executable, *args], cwd=ROOT)
        if result.returncode:
            sys.exit(result.returncode)


if __name__ == "__main__":
    main()
