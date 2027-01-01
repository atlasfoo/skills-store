# Test fixture and test case

Examples of the *Structure* section in `SKILL.md`.

## Arrange belongs to the fixture

```ts
// Bad: the id comes from a seed that the whole suite shares.
// A test of PATCH /customers that activates it breaks this one.
test("an inactive customer cannot request a loan", async () => {
  const response = await requestLoan(SEEDED_INACTIVE_CUSTOMER_ID, { amount: 1_000 });
  expect(response.status).toBe(422);
});
```

## API: one body, many cases

```ts
// Test fixture: everything about POST /loans
describe("requesting a loan", () => {
  let system: System;

  // Its own arrange. The helper is shared, the instance and its data are not.
  beforeEach(async () => {
    system = await startSystem({ maximumDebt: 500 });
    system.bureau.replies({ score: 720 });
  });
  afterEach(() => system.stop());

  // Test case: the same steps for every row
  test.each([
    { rule: "an active customer gets the loan", customer: {}, amount: 1_000, status: 201, code: undefined, loans: 1 },
    { rule: "an inactive customer is refused", customer: { status: "inactive" }, amount: 1_000, status: 422, code: "customer_not_active", loans: 0 },
    { rule: "a customer over the debt limit is refused", customer: { debt: 501 }, amount: 1_000, status: 422, code: "overdue_debt", loans: 0 },
  ])("$rule", async ({ customer, amount, status, code, loans }) => {
    const id = await system.createCustomer(customer); // this case's own data

    const response = await system.post(`/customers/${id}/loans`, { amount });

    expect(response.status).toBe(status);
    expect(response.body.code).toBe(code);
    expect(await system.loansOf(id)).toHaveLength(loans);
  });

  // Different steps, so a different test case in the same fixture
  test("a loan stays pending review when the credit bureau is down", async () => {
    system.bureau.fails(503); // local to this case: the next one gets a new system
    const id = await system.createCustomer();

    const response = await system.post(`/customers/${id}/loans`, { amount: 1_000 });

    expect(response.body.status).toBe("pending_review");
  });
});
```

Starting a whole system per case is cheap with an embedded database. With containers, start them once per run and give each case fresh data instead: see *Isolation and speed* in `boundaries.md`.

## Frontend: stories with shared helpers

```tsx
// Test fixture: the loan request route
describe("loan request page", () => {
  beforeEach(() => server.use(activeCustomer())); // reset after each test

  // Helpers carry the reuse
  const submitLoan = async (amount: string) => {
    renderRoute("/loans/new");
    await user.type(await screen.findByRole("spinbutton", { name: /amount/i }), amount);
    await user.click(screen.getByTestId("loan-submit"));
  };

  test("a customer requests a loan and sees it as pending", async () => {
    server.use(loanCreated({ status: "pending_review" }));

    await submitLoan("1000");

    expect(await screen.findByTestId("loan-status")).toHaveAttribute("data-status", "pending_review");
  });

  test("a customer can retry after the server fails", async () => {
    server.use(loanFailsOnceThenSucceeds());

    await submitLoan("1000");
    await user.click(await screen.findByTestId("retry"));

    expect(await screen.findByTestId("loan-status")).toBeVisible();
  });

  // These flows are identical, so here a table fits
  test.each(["", "0", "-5"])("the amount %j cannot be submitted", async (amount) => {
    await submitLoan(amount);

    expect(await screen.findByRole("alert")).toBeVisible();
  });
});
```
