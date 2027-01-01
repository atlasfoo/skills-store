---
name: conventional-commits-guide
version: 1.0.0
description: How to choose the type, scope, body and footers of a commit under Conventional Commits 1.0.0, and when a commit really is work in progress. Use this skill whenever you are about to write, suggest, amend, split or squash a commit, or to title a pull request that will be squash-merged, even if the user only says "commit this", "commitea", "save the progress" or "close the phase", and even if a plan, template or workflow already suggests a message such as `chore(wip)`. Also use it to explain what a commit type means, to declare a breaking change, to reference issues from a commit, or to write commits with gitmoji.
---

# Conventional Commits guide

A commit message is read long after the session that produced it: by someone running `git log` or `git blame`, and by tools that compute the next version and the changelog. Both need to know **what this commit does to the codebase**. Neither cares where you were in your task list when you made it.

This skill decides what the message says. It does not give permission to commit: if the user hasn't asked for a commit, propose the message and stop there.

## Which convention applies

When sources disagree, follow this order:

1. What the user asks for in this conversation
2. The project's written rules: commitlint or release configuration, `CONTRIBUTING`, `AGENTS.md`, `CLAUDE.md`
3. This guide
4. Messages suggested by plans, templates or workflow tools, and habits you infer from the history

Run `git log --oneline -15` and take the **vocabulary** from it: scope names, language of the descriptions, emojis or not. Don't take its mistakes. A history full of `chore(wip)` is not a reason to add another one.

If the project uses gitmoji, or the user asks for it, also read `references/gitmoji.md`.

## Format

```
<type>[(scope)][!]: <description>

[body]

[footers]
```

## Choose the type from the diff

Read the staged diff (`git diff --staged`) and ask what changes for whoever uses or maintains this code once the commit is applied. Take the first row that fits:

| Type | The commit… | Version |
|---|---|---|
| `feat` | adds or extends a capability of the product | MINOR |
| `fix` | corrects behaviour that was wrong | PATCH |
| `perf` | makes the same behaviour faster or lighter | – |
| `refactor` | restructures code; behaviour stays the same | – |
| `test` | only adds or corrects tests | – |
| `docs` | only changes documentation | – |
| `style` | only changes formatting (whitespace, semicolons), not visual styles | – |
| `build` | changes the build system, packaging or dependencies | – |
| `ci` | changes pipelines and their scripts | – |
| `revert` | undoes an earlier commit | – |
| `chore` | does maintenance that fits none of the above | – |

A breaking change in any type means MAJOR. The specification itself only defines `feat` and `fix`; the others are the widespread convention inherited from Angular, and a project may add or remove some. Release tools can also be configured to react to more types.

`chore` comes last on purpose. It tells the reader "nothing here affects you, skip it", so using it for a feature or a fix hides that change from the changelog and from whoever is hunting a regression. Before writing `chore`, check that every row above it fails. What usually remains is housekeeping such as editor settings, `.gitignore` or moving assets.

Cases that are often mislabelled:

- **Tests or docs that come with a feature or a fix** belong to that `feat` or `fix`. `test` and `docs` are for commits that contain nothing else.
- **A "refactor" that changes a result** is a `fix` or a `feat`.
- **CSS or UI changes** are `feat` or `fix`, not `style`.
- **Dependency updates** are `build(deps)`, unless the history already uses `chore(deps)`. If the update corrects a bug or vulnerability your users had, it is `fix(deps)`.
- **Markdown, prompts, templates or configuration that are the product itself** (a skill in a skills repository, a rule in a linter config package) follow the same table as code. They are not `docs` or `chore` because of their file extension.

## Work in progress is a state of the code, not of the plan

This is the mistake to watch for. A task has five steps, you finish the second, and `chore(wip): step 2` seems natural because the *task* is unfinished. But the commit is finished: it adds a domain model, extracts a module or fixes a query. That is what it should say.

Ask: **if the rest of the plan were cancelled today, could this commit stay in the history as it is?** That is, it builds, the checks that passed before still pass, and one description covers what it does. If so, it is not WIP, and it takes the type the diff deserves:

| Suggested | What the diff contains | Write |
|---|---|---|
| `chore(wip): phase 1` | new coupon entity, its rules and tests | `feat(coupons): add expiry dates and usage limits` |
| `chore(wip): prepare payments` | gateway calls moved behind an interface | `refactor(payments): put gateway calls behind an interface` |
| `chore(wip): progress on login` | expired sessions now return 401 instead of 500 | `fix(auth): return 401 when the session has expired` |

Being partial is fine. A `feat` can be one slice of a larger feature as long as the description claims only that slice: "add coupon usage limits", not "add coupons". What still lacks (no endpoint yet, for example) goes in the body when the reader could assume otherwise.

Planning and workflow tools often propose `chore(wip): <phase name>` at every checkpoint. Treat that as a placeholder that marks *when* to commit, and replace it with the real type. If a phase ends with the build and tests green, it fails the definition of WIP by itself. Phase and task numbers don't belong in the description either: nobody will have that plan at hand in a year. Keep the WIP message only when the user or the project's written rules ask for it.

**Real WIP** is code that cannot stand on its own and has to be saved anyway: the build is broken, a function is half written, you must switch machines or hand over. Then:

1. See whether a part is already complete. Commit that part with its real type and leave the rest out.
2. For the remainder, prefer `git stash` if it doesn't have to leave this machine.
3. If it does need a commit, use the project's marker or, by default, `chore(wip): <what is being built>`, on a branch that isn't shared. In the body, say what is broken or missing, so that whoever resumes can start from there.
4. Tell the user it should be amended or squashed before merging.

When you squash WIP or phase commits, write the message from the combined diff (`git diff <base>...HEAD`): the net result, not the list of steps that led to it. Ask before rewriting commits that are already pushed.

## One commit, one intent

If two types fit, there are probably two commits. The specification recommends splitting whenever possible, because each part can then be reviewed, reverted and listed in the changelog on its own. Stage by path (`git add <files>`); for changes mixed within one file, build a patch and use `git apply --cached`, since `git add -p` needs an interactive terminal.

Don't split so far that a commit fails to build without the next one, or that a feature is separated from its own tests. If the changes can't be separated, use the type that matters most to users (`feat`, then `fix`, then the rest) and mention the others in the body.

## Scope and description

**Scope** is optional: a noun that names a part of the codebase, such as `auth`, `parser` or `api`. Reuse the names in the history. Leave it out when the change is global or no name is obvious. `wip`, ticket numbers and phase names are not parts of the codebase.

**Description** completes the sentence "if applied, this commit will…":

- Imperative, lowercase first letter, no final period
- Whole first line within about 72 characters, so that tools don't cut it (commitlint's usual preset rejects more than 100)
- Specific enough to tell it from its neighbours: `fix(upload): keep the file name when a retry succeeds`, not `fix(upload): fix bug` or `refactor: improvements`
- In the language of the history. Types and footer tokens stay in English

**In a `fix`, name the symptom, not the repair.** Someone who suffered the bug will scan `git log --oneline` for what they saw go wrong. The diff shows you the mechanism, so ask what it caused: `fix(reports): include the last day of the month`, not `fix(reports): use an inclusive range comparison`. If the repair also covers cases nobody had noticed, mention them in the body.

## Body: why, not what

The specification only says that the body is free text, starts one blank line after the description and may have several paragraphs. Use it for what the diff **cannot** show:

- The problem or need behind the change, and how things behaved before
- Why this solution, when another was the obvious one
- Consequences: side effects, migrations, known limits, what is deliberately left out

Leave out:

- The list of files touched and a retelling of the diff; git already has both
- "All tests pass", which is expected of any commit
- Your process: prompts, phases, attempts, "as requested"
- Reasons you are guessing. If you don't know why the change was made and it matters, ask or omit it. An invented motive is worse than none, because someone will rely on it

Skip the body entirely when the first line says everything, as with a typo or a simple rename. Usually two to six lines are enough. Use prose, wrapped at about 72 columns; bullets only for points that are truly independent.

## Footers: data for people and tools

Footers hold references and metadata, not explanations. Each one is `Token: value` or `Token #value`, with `-` instead of spaces in the token (`Reviewed-by`). `BREAKING CHANGE` is the only token that may contain a space.

| Footer | Use it to |
|---|---|
| `BREAKING CHANGE: <what breaks and how to migrate>` | declare an incompatible change; must be uppercase |
| `Closes: #123`, `Fixes: #123` | close the issue on merge (GitHub, GitLab) |
| `Refs: #123`, `Refs: 676104e` | point to a related issue, ticket or commit without closing it |
| `Co-authored-by: Name <email>` | credit another author |
| `Reviewed-by:`, `Acked-by:`, `Signed-off-by:` | record that a person reviewed, approved or certified the change |

Only write references that you were given or can verify. Don't guess issue numbers, and don't close an issue the commit resolves only in part: use `Refs`. The review and sign-off footers are statements by a person, so add them only when that person or the project's process asks for it.

**Placement matters**, because git recognises trailers only in the last paragraph, and only if every line there looks like one:

- Put `BREAKING CHANGE:` in a paragraph of its own, before the others. Its space makes git ignore every trailer that shares the paragraph.
- Put the remaining footers together at the end, with no blank lines between them.
- Prefer `Closes: #123` to `Closes #123`. The specification accepts both, but without the colon git doesn't read the block as trailers.

## Breaking changes

A change is breaking when someone who uses the public interface must do something to keep working: a removed or renamed endpoint, option, field or export, a new required parameter, a different default. An internal signature with all its callers updated in the same commit is not.

Mark it with `!` before the colon, with a `BREAKING CHANGE:` footer, or with both. Both is best: `!` is visible in `git log --oneline`, and the footer has room for the migration. It applies to any type; `refactor!` and `build!` are valid.

## Complete example

```
feat(export)!: write report dates in UTC

Offices in different time zones exported the same sale under different
days, because dates used the time zone of the server that ran the job.
UTC was chosen over each office's own zone because head office merges
all the files.

Dates on screen still use the reader's time zone.

BREAKING CHANGE: the `date` column changes from `31/12/2025 19:00` to
`2026-01-01T00:00:00Z`. Convert it to local time before showing it.

Closes: #217
Co-authored-by: Sam Lee <sam@example.com>
```

The reason for choosing UTC is there because the author gave it. When you only have the diff, describe the consequences you can see and leave the choice unexplained.

Most commits are much shorter. This one is complete too:

```
fix(search): ignore accents when matching customer names
```

For a revert, name the commit you undo and say why:

```
revert: write report dates in UTC

The accounting import rejects the new format and can't load January.

Refs: 676104e
```

## Write it and check it

Pass multi-line messages through standard input. Repeating `-m` puts a blank line between the parts, which separates the footers from each other.

```bash
git commit -F - <<'MSG'
<message>
MSG
```

Before committing, reread the message against the diff:

- Does the type describe the diff, and not the moment of the task?
- Is everything in the diff covered by the description, and nothing more?
- If it is a `fix`, would someone who had the bug recognise it from the first line?
- Does the body say something the diff doesn't?
- If something breaks for users, is it marked?
