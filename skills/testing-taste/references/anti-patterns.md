# Anti-patterns

Use this to recognise a bad test, whether you are about to write it or auditing one. Many of these never mention the word "mock", so searching for mocks is not enough.

## Catalogue

| Smell | How it looks | Why it hurts | Instead |
|---|---|---|---|
| **Mock theatre** | More lines set up doubles than exercise the product | It tests the doubles. It passes with the real integration broken | Move out to the entry point, with real internals |
| **Disguised mocks** | `adapter.start = func(...)`, `FakeRepository`, an injected runtime that prints canned events | The same problem, without a library name to give it away | The same |
| **Mirror test** | `user_service_test` for `user_service`, one case per method | Any refactor breaks it, and the rules can't be found | One fixture per entry point, with names that state rules |
| **Call checking** | Asserts that one of your own classes was called, how many times or with which arguments | Pins *how*, says nothing about *what* | Assert the visible result |
| **Content echo** | The README contains `--verbose`; the title equals "Welcome"; the page lists every entry of the content files | Fails when copy changes, never when behaviour does | Delete |
| **Config echo** | Parses a YAML, TOML or JSON file and compares it with the same values typed again | It is a second copy of the file | Delete, or start the product with its own config and check the behaviour |
| **Hidden default** | Advances the clock 61 minutes, or sends the 101st request, because the default is 60 or 100 today | A change of setting breaks tests of behaviour that still works | Set the value in the test and check both sides of it |
| **Copy as selector** | `getByText("Start your free trial today")` just to click a button | Rewording the page breaks unrelated tests | Role, field, test id or translation key |
| **Constant against itself** | `expect(session.minutes).toBe(config.sessionMinutes)` | Can't fail, whatever the value | The same as *hidden default* |
| **Borrowed environment** | The suite needs the developer's `.env`, or passes locally and fails in CI because a value is different | Results depend on the machine, and it can reach real services | Test configuration, see `boundaries.md` |
| **Mocked settings** | `patch("app.settings")` or a fake `IConfiguration` in every test | Skips real loading and validation, and repeats setup | The same |
| **Test branch in the product** | `if (env === "test") return fakeClient` | Tests run code that no user runs | Change the value, not the code path |
| **Style echo** | `toContain("rounded-[14px]")` | Fails on redesign, can't detect a visual defect | Delete, or use visual regression if the project has adopted it |
| **Schema echo** | One case per field, checking that the validation library rejects a missing string | Tests the library, field by field | One rejected request at the entry point. Keep only rules the business defined |
| **Coverage filler** | `calls the constructor`, `covers the error branch` | Exists for a number | Find the scenario or delete the dead code |
| **Finished-migration test** | "the old text no longer appears", "the module has been extracted" | True forever after the merge | Delete when the change lands |
| **Work-process leak** | `T-030 requires…`, "failing-first (TDD red)" | Means nothing to a future reader | Rename it after the rule |
| **Testing the test tools** | Cases for the fixture server, the fake CLI or the test helpers | Product coverage: zero | Delete and simplify the double |
| **Shared seed** | A global setup inserts records or fake responses that tests look up by id | A test that changes a record breaks another one, far away | Each fixture arranges its own data |
| **Branching table** | `if (row.shouldFail)` inside a parametrized test | Nobody can tell what each row checks | One test case per set of steps |
| **Permutation flood** | Twenty invalid inputs that take the same path | Reading and running cost with no new information | One per rule, or per equivalence class |
| **Pipeline replica** | Asserts on triggers, permissions and job names of a workflow | Restates the YAML and can't prove what the platform does | See `extra-scope.md` |
| **Snapshot dump** | A large snapshot approved without reading | Any change breaks it, so people update it by reflex | Assert the two or three facts that matter |

## Pairs

### Disguised mock (Go)

```go
// Bad: replaces our own process launcher and health probe, then checks the wiring
adapter.start = func(cmd *exec.Cmd, _ time.Duration) (processTree, error) {
    assertProxyCommand(t, cmd, proxy, server)
    return tree, nil
}
adapter.probe = func(_ context.Context, addr string) error { observed = addr; return nil }

// Good: launches a small real child process and uses the product as a client would
func TestServersStayAvailableWhenAnotherOneFailsToStart(t *testing.T) {
    gateway := startGateway(t, servers{
        "alpha": healthyServer(),
        "beta":  serverThatExitsOnStartup(),
    })

    requireStatus(t, gateway.Get("/mcp/alpha"), http.StatusOK)
    requireStatus(t, gateway.Get("/mcp/beta"), http.StatusServiceUnavailable)
}
```

### Content and style echo (TypeScript)

```ts
// Bad: fails when someone edits the copy or the design
expect(html).toContain("Cloud Architecture");
expect(html).toMatch(/hover:-translate-y-1/);

// Good: the test supplies the content and checks what the product does with it
test("a visitor can narrow the project list to one sector", async () => {
  renderProjects([project({ name: "Core", sector: "banking" }), project({ name: "Shop", sector: "retail" })]);

  await user.click(screen.getByRole("button", { name: "banking" }));

  expect(screen.getByText("Core")).toBeVisible();
  expect(screen.queryByText("Shop")).toBeNull();
});
```

### Hidden default (Python)

```python
# Bad: breaks when the default goes from 60 to 30 minutes, although expiry still works
def test_token_expires(api, clock):
    token = api.login()
    clock.advance(minutes=59)
    assert api.get("/me", token).status_code == 200
    clock.advance(minutes=2)
    assert api.get("/me", token).status_code == 401

# Good: the test chooses the duration, so it only fails if expiry stops working
def test_a_session_is_refused_once_its_duration_has_passed(start_api, clock):
    api = start_api(session_minutes=10)
    token = api.login()
    clock.advance(minutes=9)
    assert api.get("/me", token).status_code == 200
    clock.advance(minutes=2)
    assert api.get("/me", token).status_code == 401
```

If the test can't set the value because the product reads it from a fixed place, making it configurable at startup is a legitimate small change. When repairing such a test, don't replace 60 with 30: that leaves the same problem for the next change.

### Copy as selector (TypeScript)

```ts
// Bad: a new wording breaks the sign-up test
await user.click(screen.getByText("Start your free trial today"));
expect(screen.getByText("Welcome aboard! Check your inbox.")).toBeVisible();

// Good: identifies the parts by their function and checks the outcome
await user.click(screen.getByTestId("sign-up-submit"));
expect(await screen.findByRole("status")).toBeVisible();
expect(await sentEmails()).toMatchObject([{ to: "ana@example.test", template: "welcome" }]);
```

### Many tests of one path (any language)

```
Bad                                          Good
validator rejects null amount                requesting a loan
validator rejects negative amount              is approved for an active account with no debt
validator rejects string amount                is rejected when the account is frozen or closed
service calls validator                        is rejected when the amount exceeds the limit
service calls repository.save                  notifies the customer once, even if the request is retried
repository.save executes INSERT              
controller returns 201
```

The right column has fewer tests, covers the same code and explains the product.

## Exceptions that look like smells

Don't delete these on sight:

- An ugly test that is the only protection for a real rule. Replace it first.
- A regression test for a past bug, even if it is oddly specific. Keep the scenario, and improve its name.
- Exact wording or format that others depend on: a public error code, a file consumed by another system, legally required text.
- Several rows with the same shape in which each row is a different business rule.
