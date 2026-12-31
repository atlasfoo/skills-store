# loans-api

HTTP API to open accounts and request loans. Needs Node 24 or later and has no dependencies.

    BUREAU_URL=https://bureau.example npm start
    npm test

| Request | Result |
|---|---|
| `POST /accounts` | Opens an account |
| `POST /accounts/:id/freeze` | Freezes it |
| `POST /accounts/:id/loans` | Requests a loan: `{ "amount": 1000 }` |
| `GET /accounts/:id/loans` | Lists its loans |
