# Establishing a testing doctrine

The result is two things: a short document that people and agents follow, and **one reference test that runs**, for others to copy. The document without the test gets ignored. The test without the document gets misread.

## 1. Understand the project

Find out from the repository, not by asking:

- What the product is and who uses it: API, web app, CLI, worker, library.
- Its entry points, and everything it talks to outside itself.
- The existing test setup, if any: framework, folders, fixtures, commands, CI gates, coverage thresholds.
- Whether some doctrine already exists in pieces, in a README or in agent instructions. If so, complete it. Don't start a rival one.
- Three to six central business rules. They give the document real examples and tell you what the reference test should cover.

If there is already a suite with problems, establish the doctrine first and clean up afterwards with `cleanup.md`. Don't do both in one pass unless the user asked for it.

## 2. Choose the origin

**Import** when the user names a project, or there is a known one with a similar stack. If the user hasn't named one, ask whether there is one. Don't go looking through their other folders without asking.

1. Read its document, its fixtures and two representative tests.
2. Sort what you find into *applies as is*, *applies with changes* (another database, another framework) and *doesn't apply*.
3. Bring over decisions, not text. Leave its domain examples, paths and names behind.
4. Check it against the rules in `SKILL.md`. A project can have a tidy suite full of internal mocks: don't import the habit. Tell the user what you left out and why.

**From scratch** when there is no such project. Take the rules in `SKILL.md` and settle for this project the decisions they leave open, listed in the next step.

## 3. Settle the decisions

Propose an answer for each, with a recommendation. Ask the user only about those that change cost or workflow and that the repository doesn't answer, together and in one go:

- Entry point through which the product is tested.
- How each external dependency is replaced, and whether a container runtime can be required locally and in CI.
- Where the configuration that applies only to tests lives, how it is loaded, and how a single test overrides one value. If the project has no mechanism, building it is part of the harness in step 5.
- Isolation between tests.
- When a unit test is acceptable **here**. Name the modules or say none. "When necessary" is not an answer.
- What is not tested, and what verifies it instead.
- Policy for extra scope. The default is none.
- Whether a coverage threshold exists and what it means. Prefer no threshold, or one that warns, to one that pushes people to write filler.

## 4. Write the document

Use `assets/TESTING.template.md`. Write it in the language of the project's other documentation and put it where the project keeps its conventions, or in `TESTING.md` at the root if there is no such place.

Keep it to what a contributor needs before writing a test, about a page or two. Generic testing theory doesn't belong there: each sentence should decide something for this project. Delete the template sections that don't apply.

Add one line to the file that agents load (`AGENTS.md`, `CLAUDE.md` or equivalent) pointing to it, for example: "Before writing or changing tests, read `TESTING.md`." Without that line, agents won't find it. If no such file exists, suggest one instead of creating it.

## 5. Write the reference test

Build the minimum harness the document describes, plus a small file for one real capability: its happy path and one or two sad paths that override the arrange of its test fixture. Run it. Break the rule in the code to see it fail, then restore it.

If the environment prevents running it (no container runtime, for example), say so clearly. Don't present the doctrine as verified.

Don't fill in the rest of the suite. That is a separate piece of work, and the user should see the doctrine first.

## 6. Hand over

Tell the user the decisions you made, the ones that are theirs to confirm, what was imported or left out, and which existing tests contradict the new doctrine. Offer the cleanup as the next step.
