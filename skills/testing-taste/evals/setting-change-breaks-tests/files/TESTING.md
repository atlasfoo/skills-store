# Testing

We test the API over HTTP, from the outside. Test names are the business rules.

- Run everything with `npm test`. We use `node:test` and add no libraries.
- One file per business capability in `test/`. Example: `test/requesting-a-loan.test.js`.
- `test/support/system.js` starts the whole API on a real SQLite database, with a fake credit bureau over HTTP. It describes a healthy system: each test overrides what it needs.
- Our own modules are never mocked or tested in isolation.
