# Boundaries, doubles and fixtures

How to apply rule 4 (mock at the outermost layer). Contents: choosing the double, tools by ecosystem, test configuration, no container runtime, isolation and speed, fixtures and sad paths, time and randomness.

## Choosing the double

| Dependency | Use | Avoid |
|---|---|---|
| Database, queue, cache, object storage | The same engine and major version as production, in a disposable container, with the project's real migrations | A fake repository; another SQL engine standing in for production's |
| Third-party HTTP API | A fake server or network interceptor returning realistic responses, including its real error format | Stubbing your own API client class |
| Another service of your organisation | The same as a third-party API. Use its published contract if there is one | Starting the whole platform for each suite |
| SDK that takes an endpoint or base URL | Point it at a fake server or local emulator | Mocking the SDK's methods |
| SDK that can't be redirected | Replace the SDK client at the point where the app is assembled | Patching imports inside individual modules |
| File system, processes | The real ones, in a temporary directory | Mocking `open`, `fs` or `exec` |
| Your own code | Nothing: let it run | Any double, unless explicitly decided |

If the app offers no way to inject the external address (a hard-coded URL, a client built at import time), making it configurable is a small and legitimate product change, better than patching internals. See *Test configuration*.

## Tools by ecosystem

Use what the project already has. These are starting points for a project that has nothing. Check the current documentation before writing code, because these APIs change.

| Ecosystem | Real services | External HTTP |
|---|---|---|
| Java, Kotlin | Testcontainers | WireMock, MockWebServer |
| .NET | Testcontainers for .NET | WireMock.Net |
| Go | testcontainers-go | `net/http/httptest` |
| Python | testcontainers-python | pytest-httpserver, respx, responses |
| Node, browser | testcontainers-node | MSW, nock |
| Rust | testcontainers-rs | wiremock |
| Ruby | testcontainers-ruby, or the CI's service containers | WebMock |
| PHP | The project's compose services | WireMock in a container, or the HTTP client's mock transport |
| UI | Drive the rendered page as a user would. Find elements by role, field or test id, not by editable copy | Intercept at the network, not in hooks or stores |

Adding a dependency or requiring a container runtime affects everyone who runs the suite. Tell the user before doing it.

## Test configuration

An app that takes its settings from a file or the environment needs values that apply only when tests run. Use the app's real loading mechanism and change only the values: replacing the settings object with a mock leaves parsing, validation and wiring untested.

There are three levels, and each one overrides the previous:

| Level | Holds | Lives in |
|---|---|---|
| Test configuration | Fake credentials, stable limits and durations, short timeouts, features off or on | A file in the repository or the shared setup |
| Values known at startup | Container ports, the URL of the fake server, temporary folders | The shared setup, when it starts the app |
| Scenario | The one setting that this rule turns on | The test itself |

What makes it reliable:

- **Self-contained.** Override everything that points outside the system and every setting that affects behaviour under test. When the product gains a setting, it gains its value here too. The suite must pass on a clean clone with no personal `.env` and no secrets.
- **Never falls back to real values.** This is the dangerous failure: an override that is missing or arrives late, and a suite that truncates a real database. Many loaders read `.env` for whatever is missing. Prevent that file from being read in tests, or give obviously fake values to every external address and credential (`http://bureau.invalid`), so that a mistake fails instead of connecting.
- **Arrives before the app reads it.** Settings read at import time, or while the app is being built, ignore later overrides. Check it once, by making sure the app really uses the test value.
- **No real secrets in it**, so it can be committed.
- **Only the differences.** Don't copy the whole production file: the copy goes stale in silence.
- **The product doesn't know about it.** No `if environment == "test"` in product code: that branch is what the tests would run, and nobody else would.
- **It isn't a subject.** Don't write tests that check the values of the test configuration.

Use the mechanism the framework already has. Common ones, to be checked against the current documentation:

| Stack | For the whole suite | For one scenario |
|---|---|---|
| ASP.NET Core | A `WebApplicationFactory` that adds in-memory settings or an `appsettings` file for the test environment | A factory derived with `WithWebHostBuilder` |
| Django | A settings module for tests that imports the base one, selected with `--settings` or `DJANGO_SETTINGS_MODULE` | `override_settings` |
| Spring | A test profile, with dynamic properties for container ports | Properties on the test class |
| Node with `.env` | The runner's own environment (in Vitest, `test.env`, which can load `.env.test` through `loadEnv`) | An option passed when starting the app, or `vi.stubEnv` |
| Go, Rust and others | Build the configuration struct in the shared setup and start the app with it | The same struct with one field changed |

In ASP.NET Core, settings added through `ConfigureAppConfiguration` are only visible once the app has been built, so code in `Program.cs` that reads configuration earlier gets the real value. It is a typical case of an override that arrives late.

If the app reads the environment from many scattered places, gathering those reads into one object created at startup is a small product change that makes all this possible. Propose it to the user if it goes beyond the task.

## No container runtime

In order of preference:

1. A service the project already provides (compose, a development instance reserved for tests, the platform's local emulator).
2. An embedded build of the **same** engine.
3. A different engine or an in-memory fake, only if the user accepts it. Name what stops being verified: constraints, transactions, dialect, locking.

Don't quietly skip tests when a dependency is missing. A suite that passes because it didn't run is worse than one that fails with a clear message.

## Isolation and speed

Integration suites get slow through setup, not through crossing layers.

- Start each container once per run and share it. Never start one per test.
- Isolate data, not infrastructure: a transaction rolled back per test, a truncate between tests, or unique identifiers per test. Use the third option when tests run in parallel or the app commits its own transactions.
- Build the app once if it holds no state.
- Wait for conditions with a timeout. Don't use fixed sleeps.

## Fixtures and sad paths

The global fixture is one healthy world: app started, schema migrated, external APIs answering successfully. Each sad path declares its own difference, next to the assertion that depends on it.

```ts
// Shared setup: external APIs answer as they do on a good day
export const server = setupServer(
  http.get("https://bureau.test/score/:id", () => HttpResponse.json({ score: 720 })),
);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// One test overrides one thing, and the reader sees the cause beside the effect
test("a loan stays pending review when the credit bureau is down", async () => {
  server.use(
    http.get("https://bureau.test/score/:id", () => new HttpResponse(null, { status: 503 })),
  );

  const loan = await requestLoan({ amount: 1_000 });

  expect(loan.status).toBe("pending_review");
});
```

The healthy world also **brings its own settings** through the test configuration: limits, durations, thresholds. If the shared fixture answers with a score of 720 and leaves the minimum to the product's default, raising that default to 730 breaks every test that uses it.

The override belongs to the narrowest scope that needs it: one test, or the group if every test in it shares the condition ("when the account is frozen").

Prefer builders with healthy defaults, so that a test only states what is different:

```python
open_account()                    # healthy
open_account(status="frozen")     # the only thing that matters in this test
```

Signs that a global fixture has gone wrong: records named `invalid_user_3`, flags such as `fail_on_second_call`, tests that depend on how many rows are seeded, or edits to the shared file each time a test is added.

Don't write tests for fixtures and fakes. If a double is complex enough to need tests, replace it with something real or simplify it.

## Time and randomness

These are external too. Inject a clock or a seed at the edge of the app, using the project's mechanism if there is one, and set it in the test: "a purchase made 31 days ago". Don't mock date functions inside modules.
