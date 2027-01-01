---
name: testing-taste
version: 1.0.0
description: Strict, language-agnostic rules for writing, planning and cleaning up automated tests, so that suites stay small, integration-first, black-box and readable as product documentation. Use this skill whenever you are about to write, add, change or review a test in any language or framework, with or without TDD, including when tests are only one part of a feature or bugfix ("implement X", "fix this bug", "add coverage", "make sure it's tested"). Also use it to define or import a testing strategy for a project that has none, and to audit, prune or improve a suite that is slow, bloated, mock-heavy or missing important cases, or whose tests break when a text, a style or a setting changes. Consult it before testing CI/CD workflows, release scripts, infrastructure as code, configuration or content files.
---

# Testing taste

Left to their defaults, agents write tests that mirror the code: one test file per source file, mocks for every collaborator, assertions on strings copied from the implementation. Those tests break when the code is refactored and pass when the product is broken. Every one of them is also read again by future agents and run again by every pipeline.

Aim for the opposite: **few, wide tests that describe what the product does.** Someone who reads only the tests should learn the business rules. Someone who rewrites the implementation should not have to touch them.

## Pick the job

| The user wants | Do |
|---|---|
| Code written, fixed or covered by tests | Follow this file |
| A testing strategy for a project that lacks one, or one imported from another project | Read `references/doctrine.md` |
| An existing suite cleaned, reduced, sped up or completed | Read `references/cleanup.md` |

If you are writing tests and find no doctrine, don't stop to write one. Follow this file and offer to establish a doctrine when you finish.

## First, find the project's doctrine

Before writing a test, look for the written rules (`TESTING.md`, `docs/`, `CONTRIBUTING`, `AGENTS.md`, `CLAUDE.md`, a README inside the tests folder), then open two or three existing tests, the shared fixtures, and the command that runs the suite. When sources disagree, this is the order:

1. What the user asks for in this conversation
2. The project's written testing doctrine
3. The rules below
4. Habits you infer from existing tests

Existing tests still decide the **mechanics**, even when nothing is written down: framework, folder, naming, helpers, fixtures, run command. Don't add a second framework, a parallel test folder or a new helper that duplicates one already there. Neighbouring tests written one per scenario don't stop you from putting yours in a table, with the runner's parametrize or a loop over the rows; leave the old ones as they are. What an unwritten habit does not decide is **strategy**. If the neighbouring tests mock every collaborator and no doctrine asks for that, keep their mechanics, write yours by the rules below, and mention the difference to the user.

## The rules

### 1. Integration first

Test through the widest entry point that is practical: the HTTP endpoint, the CLI command, the message consumer, the rendered page, the public API of a library. One test that crosses routing, validation, domain logic and persistence protects more than ten that isolate each layer, and it survives refactoring.

A unit test is a decision, not a fallback. It is justified when:

- the product **is** a library, so its public API is the entry point; or
- arranging one particular case through the entry point is unreasonably complex, such as a race, a clock edge, or a calculation with a large input space.

In the second case, if the doctrine doesn't already allow it, tell the user which case it is and why integration doesn't reach it, and let them decide. If nobody can answer, leave the case out and report it as an open decision.

### 2. Black box, in business terms

The person using the product doesn't know what is inside. They provide an input and expect an output, or perform an action and expect a response. Write tests from that position:

- Derive scenarios from the requirement, not from the code's branches.
- Observe results where the user would: the response, the screen, the exit code, a later read through the same interface. Query the database directly only when the product offers no way to see the effect.
- A request that reaches an external system is observable behaviour ("the customer is charged once"). A call between two of your own classes is not.
- Coverage is a result, not a goal. Don't write a test to reach a line. If no business scenario reaches it, ask whether that code should exist.

### 3. Tests document the product

The list of test names should read like the product's rules, and each body should show the conditions that matter.

- Name the rule, not the function: `a frozen account cannot request a loan`, not `test_validate_returns_false`.
- Group by the entry point under test and name each group after what it does for the user (requesting a loan, closing a ticket), not after internal classes or files. See *Structure* below.
- Keep the values that trigger the rule visible in the test and hide irrelevant setup behind helpers. A reader should see *why* this case is rejected without opening another file.
- Use the domain's vocabulary, in the language the project already uses for it.
- Leave out how the work was organised: ticket numbers, plan steps, "TDD red phase", "not extracted yet".

### 4. Mock at the outermost layer

Replace only what lies outside the system, as far out as possible, so that all your own code runs for real. Go down this list only when the previous level cannot give you the scenario:

1. **Databases, queues, caches**: run the real engine, disposable (Testcontainers or the project's equivalent).
2. **External APIs**: fake the server at the network level, so your real HTTP client, serialization and error handling run.
3. **Third-party libraries and SDKs**: replace the SDK only if its traffic can't be redirected or intercepted.
4. **Internal code**: exceptional. It needs the same explicit decision as a unit test.

Hand-written stubs, overridden function fields and fake repositories count as mocks even if no mocking library is involved. If the doubles take up more of the test than the scenario does, the test is at the wrong level: move it outward.

**Arrange.** What you replace, and how it answers, is declared by the test fixture that needs it, never by a setup shared across the suite. See *Structure* below.

**Test configuration.** If the app reads its settings from somewhere (`appsettings.json`, `settings.py`, `.env`, environment variables), the project needs a set of values that applies **only while tests run**, loaded through the app's own configuration mechanism. This is what makes the list above cheap: replacing a database or an API becomes changing a connection string or a URL, and the code that uses them runs untouched. It also frees the suite from the real values, so it runs the same on a clean clone, on a laptop with a personal `.env`, and in CI. If the project has no such mechanism, set it up before reaching for mocks.

`references/boundaries.md` covers tools by ecosystem, test configuration, isolation between tests, fixture overrides, and what to do without a container runtime.

### 5. Never depend on configuration or content

**Changing a word on a page or a setting's value must not break a test.** If the session length goes from 60 to 30 minutes, or a heading is reworded, the product still works, so the suite must stay green. This dependency comes in two forms:

- **Direct**: the test asserts the value itself. The title equals "Welcome", the default is 60, the README contains `--verbose`, the card has a CSS class. It only says that the file changed, which the diff already says. Don't write it.
- **Hidden**: the test checks real behaviour but relies on the current value. It advances the clock 61 minutes because the default happens to be 60, or finds a button by its marketing copy. This one is easy to miss because the test looks reasonable.

What to do instead:

- **Configuration is an input.** The test configuration (rule 4) gives the whole suite stable values. When a scenario turns on one of them, set it in that test, where the reader can see it, and test around it: with sessions of 10 minutes, a request at minute 9 works and one at minute 11 is refused. Don't rely on the default, and don't compare against the constant imported from the product, because that passes with any value, even a wrong one.
- **Content is an input too.** Give the page your own content and check what the product does with it. To find elements, use what doesn't change with the copy: role, form field, test id or translation key.
- For errors, assert the status, code, type or offending field, not the sentence.

**The exception is a value that is itself a business rule**: "a purchase can be returned within 30 days", a legally required notice, a public error code. To tell them apart, ask: *if someone changed this value on purpose, would they be changing a product rule, or adjusting a setting or a text?* A rule is asserted, and the test name states it. A setting or a text is not. If you can't tell, ask the user.

**A rule whose value is stored in the settings** is both things at once, and it is where this most often goes wrong. The test names the rule *and* sets the value: it starts the app with a return period of 30 days, then checks a return on day 30 and another on day 31. It still documents the rule, and it doesn't break when the setting changes. So whenever your change adds a setting to the product, add it to the test configuration in the same change. If nobody should be able to change the value without a test failing, it isn't a setting: suggest keeping it in the code as a constant.

Likewise, don't re-test what the compiler, the schema library or the framework guarantees.

### 6. Outside product code, no doctrine means no tests

CI/CD workflows, release scripts, infrastructure as code, build configuration and repository tooling are out of scope by default. Without a clear discipline, tests for them become a second copy of the YAML, larger than the thing they check, while proving nothing about the real platform.

Write them only if the project has an explicit doctrine for that kind of artifact, or if the user agrees to one first. Otherwise use the tool's own validation (a linter, `plan`, a dry run, one real run) and say that this is how you verified it. A request like "make sure the pipeline is tested" is a reason to raise this, not to improvise a suite. Read `references/extra-scope.md` before going further.

## Structure: test fixture and test case

**A test fixture is every test of one unit under test**: an endpoint, a CLI command, a consumer, a frontend route or component, or a public function or class. It is usually one file or one `describe` block. The unit is the entry point chosen by rule 1, so this doesn't mean one fixture per source file. (Some tools, pytest among them, use "fixture" for a setup function. Here it means the group.)

**Each test fixture declares its own arrange.** It inserts the data it needs and sets up its own API fakes and code doubles. Nothing depends on a global seed or a suite-wide one-time setup: a test that expects an inactive customer must not rely on an id seeded for everyone, because a test of another endpoint may activate that customer.

- Shared across the suite: only machinery without scenario state, such as containers, migrations, the test configuration, and helpers or builders that each fixture calls.
- Local: every record, fake response and double. Create what a case may change for that case, with unique identifiers.
- Reversible: undo it after each case (rollback, truncate, reset handlers, restore the double).
- The check: any test passes alone, in any order and in parallel.

**A test case is one reusable piece of test code that runs once per set of parameters.** When tests share their steps and only data differs, write the body once and list the scenarios as named rows: build the request, call the endpoint, check the response. Each row holds the input and the expected result, and reads as a business rule. The two sides of a limit (day 89 refused, day 90 approved) are two rows of the same test case: the expected outcome is a parameter. Prefer this by default, and keep separate tests when the steps differ or the table would read worse. If the body would need an `if` on the row to decide what to do or check, those are two test cases.

**Frontend is often different.** Tests there read like stories, and two scenarios of a route may share no steps. Keep the fixture (one component or route, with its own arrange), write each flow as its own named test, and move the repeated parts into helpers such as `renderLoanForm()` or `submitLoan(amount)`. Parametrize only flows that really are the same, such as a series of rejected field values. Don't force a table.

`references/structure.md` has examples of both.

## Before each test

Answer these four questions. They take less time than deleting the test later.

1. **Which rule does it protect?** Finish the sentence "The product must … when …". If you can only finish it with a function name, a file path or "the config contains", don't write the test.
2. **Is it already protected?** Look for a test that passes through this path. Prefer extending it, or adding a row to its table, over writing a new one.
3. **What is the widest practical entry point?**
4. **What is really external here?** Only that gets replaced.

## Working with TDD

Recommend TDD and use it unless the user prefers otherwise. It fits these rules because a test written before the code can only describe behaviour. The unit of the cycle is **a business scenario**, not a function or a class. Taking it as "one test per function" is what fills projects with noise.

1. List the scenarios in one line each: the happy path, then each rule that can reject or change the outcome. If the list is long or a rule is ambiguous, show it to the user before continuing.
2. Write the first scenario as an integration test. Run it and confirm it fails **because the behaviour is missing**, not because of an import, a typo or a missing fixture.
3. Implement the minimum to make it pass.
4. Refactor with the tests untouched. If a refactor forces you to edit a test, that test knew too much.
5. Move on to the next scenario. If it takes the same steps as one you already have, add it as a row of that test case instead of writing a new test. Delete any scaffolding test that only helped you get started.

If the code already exists, still take the scenarios from the requirement. Then prove that each test can fail: break the rule in the code, see the test go red, and restore the code. A test you have never seen fail proves nothing.

**Example.** Requirement: *only active accounts with no overdue debt can request a loan.*

```python
# Bad: mirrors the implementation. Passes even if the endpoint is broken.
def test_validate_uses_repository():
    repo, debts, notifier = Mock(), Mock(), Mock()
    repo.get.return_value = Mock(status="ACTIVE")
    debts.find.return_value = []
    LoanService(repo, debts, notifier).validate("acc-1")
    assert repo.get.called

# Good: real app, real database. Each row is a business rule, allowed and refused alike.
@pytest.mark.parametrize("account, status, code, loans", [
    ({},                    201, None,                 1),
    ({"status": "frozen"},  422, "account_not_active", 0),
    ({"status": "closed"},  422, "account_not_active", 0),
    ({"overdue_debt": 1},   422, "overdue_debt",       0),
], ids=["eligible account", "frozen account", "closed account", "any overdue debt"])
def test_only_an_eligible_account_gets_a_loan(api, open_account, account, status, code, loans):
    account_id = open_account(**account)

    response = api.post(f"/accounts/{account_id}/loans", json={"amount": 1000_00})

    assert response.status_code == status
    assert response.json().get("code") == code
    assert len(api.get(f"/accounts/{account_id}/loans").json()) == loans
```

For more pairs like this, and for the smells that don't look like mocks, read `references/anti-patterns.md`.

## Before you finish

Reread the tests you added as if someone else had written them, and delete or merge whatever fails:

- Would it survive a rewrite of the implementation with the same behaviour?
- Would it fail if the business rule broke?
- Does it pass alone and in any order, using only what its own fixture arranged?
- Would it stay green if someone changed a default setting or reworded a text? Check it: change the defaults your tests touch, including the ones you just added, run the suite, and restore them.
- Does it say something that no other test says?
- Can you learn the rule from the test alone?
- Is the amount of test code reasonable for the change? Several times more test lines than product lines is a reason to look again.

Run the suite with the project's own command. Then tell the user, briefly: the business rules now protected, any unit test or internal mock and the reason for it, and what you deliberately left untested. Describe only what you saw in this project. The examples in this skill illustrate a pattern: don't quote their names or calls as if they had been in the user's code.
