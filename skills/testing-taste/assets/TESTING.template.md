# Testing

<!-- Keep each section to the decisions of this project. Delete whatever doesn't apply, including these comments. -->

We test what the product does, from the outside, with few and wide tests. The test names are the list of business rules.

## Running

| What | Command |
|---|---|
| Whole suite | `<command>` |
| One file or test | `<command>` |

Requirements: <container runtime, versions, services>

## How a test is written

- **Entry point**: tests go through <HTTP API / CLI / page / public API>.
- **Location and naming**: `<folder>`, one test fixture per entry point (`<example>`). The name states the rule: "<real example from this product>".
- **Reference test**: `<path>`. Copy its structure.
- **Order of work**: test first. List the scenarios, then one failing test per scenario.

## What is replaced, and with what

| Dependency | In tests |
|---|---|
| <Database> | <same engine, disposable, real migrations> |
| <External API> | <fake server at network level> |
| <Clock, identifiers> | <mechanism> |

Our own code is never mocked. Exceptions: <none / list with reason>.

## Test configuration

- Values that apply only to tests: `<file or setup path>`, loaded by `<mechanism>`. It holds no real secrets and doesn't read `<.env / local settings>`.
- To change one value in one test: `<example>`.

## Fixtures

- The shared setup (`<path>`) holds only infrastructure and helpers: no records, no fake responses.
- Each test fixture arranges its own data and doubles, and undoes them after each case. Each sad path overrides what it needs. Example: `<path>`.
- Tests with the same steps are one parametrized test case. <Frontend: one named test per flow, with shared helpers.>
- If a scenario turns on a setting or a text, the test sets it. No test depends on the product's default values or on editable copy.
- Isolation: <rollback / truncate / unique identifiers>.

## When a unit test is accepted

<None / named modules and why the entry point doesn't reach them>. Any other case is agreed on first.

## What we don't test

| What | How it is verified |
|---|---|
| Copy, styles, configuration values | Review |
| <CI/CD, infrastructure, scripts> | <linter, plan, dry run> |

## Before asking for review

- Would the test survive a rewrite of the implementation?
- Does it fail if the rule breaks?
- Does it say something that no other test says?
