# skills-store

A collection of skills for coding agents (Claude Code, Codex, Cursor, OpenCode, and others that are compatible).

## Installation

They are installed with the [`skills` CLI](https://github.com/vercel-labs/skills), which runs with `npx` (requires Node.js).

```bash
# List the available skills without installing anything
npx skills add atlasfoo/skills-store --list

# Interactive install: you choose skills and agents
npx skills add atlasfoo/skills-store

# A specific skill
npx skills add atlasfoo/skills-store --skill testing-taste

# Global (for all your projects) and for a specific agent
npx skills add atlasfoo/skills-store --skill conventional-commits-guide -g -a claude-code

# Every skill, for every agent, with no prompts
npx skills add atlasfoo/skills-store --all
```

By default the install is local to the current project; with `-g` it becomes available at the user level.

To update or uninstall:

```bash
npx skills update
npx skills remove testing-taste
```

## Skills index

- [Rules](#rules)
  - [General](#general): [`testing-taste`](#testing-taste)
  - [By language or framework](#by-language-or-framework)
- [Tool usage](#tool-usage): [`conventional-commits-guide`](#conventional-commits-guide)
- [Agent behavior](#agent-behavior)

Each skill activates on its own when the request matches its description. You can also name it explicitly, or invoke it as `/skill-name` in agents that allow that.

## Rules

Criteria the agent must follow when producing code and other artifacts.

### General

These apply to any language or framework.

#### `testing-taste`

Strict rules for writing, planning, and cleaning up automated tests: small suites, integration first, black-box, and readable as product documentation. [See the skill](skills/testing-taste/SKILL.md).

Usage examples:

```text
Implement the rule "only active accounts can request a loan", with its tests.
```

```text
Define a testing strategy for this project.
```

```text
The suite takes too long and is full of mocks. Audit it and clean it up.
```

```text
I changed a button label and 12 tests broke. Fix it.
```

### By language or framework

Rules that apply only to a specific stack.

_There are no skills in this category yet._

## Tool usage

How to use tools, CLIs, and related conventions correctly.

#### `conventional-commits-guide`

How to choose the type, scope, body, and footers of a commit according to Conventional Commits 1.0.0, when something is truly _work in progress_, and how to use gitmoji. [See the skill](skills/conventional-commits-guide/SKILL.md).

Usage examples:

```text
Commit the changes.
```

```text
We're closing phase 2 of the plan. Save the progress.
```

```text
This change breaks the export API. Propose the commit message and don't commit yet.
```

```text
Make the commit with gitmoji and reference issue #217.
```

## Agent behavior

How the agent plans, communicates, and makes decisions.

_There are no skills in this category yet._

## Versioning

Each skill has its own [SemVer](https://semver.org/) version, managed with [commitizen](https://commitizen-tools.github.io/commitizen/): the `version` field in its `SKILL.md`, the tags `<skill>-vX.Y.Z`, and its own `CHANGELOG.md`.

The commit **scope** decides which skill is bumped, and it must be the folder name:

| Commit | Effect on `testing-taste` |
|---|---|
| `fix(testing-taste): …`, `perf(…)`, `refactor(…)` | PATCH |
| `feat(testing-taste): …` | MINOR |
| `feat(testing-taste)!: …` (any type with `!`) | MAJOR |
| `docs`, `test`, `chore`, without `!` | none |

An incompatible change is always marked with `!`; the `BREAKING CHANGE:` footer alone does not bump the version. If a change affects two skills, make one commit per skill. Pull request CI checks these rules.

When you push to `master`, [`bump.yml`](.github/workflows/bump.yml) bumps the versions, publishes commits and tags, and creates a GitHub Release for each tag, with the changelog notes. Afterwards, run `git pull`.

Version commits are signed by the GitHub App `versbot` and end with `[skip-ci]`, the marker that tells pipelines to skip them. The workflow needs the `RELEASE_APP_CLIENT_ID` variable, the `RELEASE_APP_PRIVATE_KEY` secret, and the App installed on the repository.

To validate messages before pushing them:

```bash
uv tool install commitizen==4.18.1
cz check --rev-range origin/master..HEAD
scripts/check-commits.sh origin/master..HEAD
```

## Adding a skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` in the frontmatter. Supporting material goes in `references/`, `assets/`, or `scripts/`, and evaluations go in `evals/`.
2. Add `version: 1.0.0` to the frontmatter and copy another skill's `.cz.toml`, changing the name in every occurrence and leaving `version = "1.0.0"`.
3. Add it to this index, in its category, with a description and usage examples.
4. Check that the CLI detects it: `npx skills add . --list`.
