#!/usr/bin/env python3
"""Inventory of a project's test suite: where the lines are and what to read first.

Usage: suite_inventory.py [project-root] [--top N] [--json]

Everything is a text heuristic, for any language. The signals say which files to
read first; they are not a verdict. Tests written inside source files (such as
Rust's) are counted as source.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

CODE = set(
    "c cc clj cpp cs dart ex exs erl go groovy java js jsx kt kts lua mjs cjs mts cts "
    "php pl py rb rs scala sh swift ts tsx vue svelte astro bats".split()
)
SKIP_DIRS = {
    "node_modules", "vendor", "dist", "build", "out", "target", "coverage", ".git",
    ".venv", "venv", "__pycache__", ".next", ".devenv", "third_party", "generated",
}
TEST_NAME = re.compile(
    r"(^test_.+|.+_test|.+_spec|.+[.-](test|spec|cy|e2e)|.+(Test|Tests|Spec|IT)|tests?|conftest)$"
)
TEST_DIRS = {"test", "tests", "__tests__", "spec", "specs", "e2e", "testdata", "androidTest"}
EXTRA_PATH = re.compile(
    r"(^|[/_.-])(infra|infrastructure|terraform|pulumi|cdk|helm|k8s|deploy|deployment|release|"
    r"pipelines?|ci|cicd|scripts?|tooling)([/_.-]|$)", re.I
)
EXTRA_CODE = re.compile(r"\.github\b.{0,20}workflows|\.gitlab-ci|Jenkinsfile|pulumi\.runtime|aws-cdk-lib/assertions")
CASE = re.compile(
    r"^\s*(async\s+)?def test_|^func (Test|Fuzz)\w+\(|^\s*(it|test|specify|scenario)(\.\w+)*\s*(\(|[\"'].*\bdo\b)|"
    r"^\s*@(Test|ParameterizedTest)\b|^\s*\[(Fact|Theory|Test|TestMethod|TestCase)\b|"
    r"^\s*(public )?function test\w+|^\s*#\[(\w+::)?test\]|^\s*@test\s+[\"']"
)
SIGNALS = {
    # Lines that set up or inspect doubles.
    "doubles": re.compile(
        r"\b(mock|mocks|mocked|stub|stubs|fake|fakes|spy|spies)\b|[Mm]ock[A-Z(]|[a-z](Mock|Stub|Fake|Spy)([A-Z]|\b)|"
        r"\b(Mock|Stub|Fake|Spy)[A-Z]\w*|monkeypatch|@patch|\bjest\.fn|\bvi\.fn|\bsinon\b|"
        r"(return_value|side_effect)\b|\bgomock\b|\bwhen\(.+\)\.then|\binstance_double\b|"
        # A function assigned over a field of an object: a double without a library.
        r"^\s*\w+(\.\w+)+ = (func\(|lambda\b|(async )?\([^)]*\)\s*=>)"
    ),
    # Checks on how collaborators were called.
    "call-checks": re.compile(
        r"assert_(any_|not_)?(called|awaited)|toHaveBeenCalled|toHaveBeenNthCalled|\bverify\(|"
        r"\.Verify\(|AssertExpectations|AssertCalled|to have_received|shouldHaveReceived"
    ),
    # Reads files of the repository itself: docs, config, workflows.
    "reads-repo-files": re.compile(
        r"README|CHANGELOG|\.github\b|Dockerfile|package\.json|pyproject\.toml|"
        r"(readFile(Sync)?|ReadFile|read_text|open|load)\w*\(.{0,80}\.(ya?ml|toml|md|tf)\b|"
        r"(\broot(_?dir)?\b|\bcwd\b|\.\.).{0,60}\.(ya?ml|toml|md|tf)\b", re.I
    ),
    # Styling copied into assertions.
    "style-checks": re.compile(
        r"(toContain|toMatch|toHaveClass|assertIn|Contains)\w*\(.*(hover:|rounded|\b(bg|text|px|py|mt|mb|flex|grid)-)"
    ),
    # Traces of how the work was organised.
    "process-leaks": re.compile(r"\bT-\d{2,}\b|TDD[ -]?(red|green)|failing[- ]first|\bphase \d\b", re.I),
}


def project_files(root):
    """Tracked and untracked files that git doesn't ignore, or a plain walk outside git."""
    listing = subprocess.run(
        ["git", "-C", str(root), "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        capture_output=True,
    )
    if listing.returncode == 0:
        names = {n.decode("utf-8", "replace") for n in listing.stdout.split(b"\0") if n}
    else:
        names = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
    for name in sorted(names):
        path = Path(name)
        if path.suffix.lstrip(".") in CODE and not SKIP_DIRS & set(path.parts[:-1]):
            if (root / path).is_file():
                yield path


def is_test(path):
    return bool(TEST_NAME.match(path.stem)) or bool(TEST_DIRS & set(path.parts[:-1]))


def inspect(root, path):
    lines = [l for l in (root / path).read_text("utf-8", "replace").splitlines() if l.strip()]
    text = "\n".join(lines)
    return {
        "file": path.as_posix(),
        "lines": len(lines),
        "cases": sum(bool(CASE.search(l)) for l in lines),
        "extra_scope": bool(EXTRA_PATH.search(path.as_posix()) or EXTRA_CODE.search(text)),
        "signals": {
            name: count
            for name, pattern in SIGNALS.items()
            if (count := sum(bool(pattern.search(l)) for l in lines))
        },
    }


def percent(part, whole):
    return f"{100 * part / whole:.0f}%" if whole else "n/a"


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("root", nargs="?", default=".", type=Path)
    parser.add_argument("--top", type=int, default=20, help="files to list (default 20)")
    parser.add_argument("--json", action="store_true", help="print every test file as JSON")
    args = parser.parse_args()
    root = args.root.resolve()
    if not root.is_dir():
        sys.exit(f"not a directory: {root}")

    source_lines, tests = 0, []
    for path in project_files(root):
        info = inspect(root, path)
        if is_test(path):
            tests.append(info)
        else:
            source_lines += info["lines"]

    test_lines = sum(t["lines"] for t in tests)
    extra = [t for t in tests if t["extra_scope"]]
    extra_lines = sum(t["lines"] for t in extra)
    summary = {
        "source_lines": source_lines,
        "test_lines": test_lines,
        "test_files": len(tests),
        "test_cases": sum(t["cases"] for t in tests),
        "extra_scope_lines": extra_lines,
        "extra_scope_files": len(extra),
    }
    # Weigh each file by size and by the share of lines that carry a signal.
    tests.sort(key=lambda t: t["lines"] + 10 * sum(t["signals"].values()), reverse=True)

    if args.json:
        print(json.dumps({"summary": summary, "tests": tests}, indent=2))
        return
    if not tests:
        print(f"No test files found. Source: {source_lines} lines.")
        return

    ratio = f"{test_lines / source_lines:.1f}" if source_lines else "n/a"
    print(f"Source       {source_lines:>7} lines (non-blank)")
    print(f"Tests        {test_lines:>7} lines in {len(tests)} files, about {summary['test_cases']} cases")
    print(f"Test/source  {ratio:>7}")
    print(f"Extra scope  {extra_lines:>7} lines in {len(extra)} files, {percent(extra_lines, test_lines)} of the tests")
    print(f"\nRead first ({min(args.top, len(tests))} of {len(tests)}; signals are lines matched, not verdicts)\n")
    print(f"{'lines':>6} {'cases':>6}  file")
    for test in tests[: args.top]:
        notes = [f"{name}:{count}" for name, count in test["signals"].items()]
        if test["extra_scope"]:
            notes.insert(0, "EXTRA-SCOPE")
        print(f"{test['lines']:>6} {test['cases']:>6}  {test['file']}" + (f"   [{', '.join(notes)}]" if notes else ""))


if __name__ == "__main__":
    main()
