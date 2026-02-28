# Banking Simulation Backend – Documentation

## Overview

- **Purpose:** A full-featured bank simulation REST API replicating real banking system functionality: user accounts with auto-generated account numbers, self-service deposits, user-to-user transfers by account number, bill payments, mobile top-ups, credit/debit card applications with admin approval, and a complete admin panel.
- **Stack:** Node.js, Express, Mongoose (MongoDB), JSON Web Tokens (JWT), bcryptjs, cookie-parser.

---

## Architecture

### Directory Structure

```
Backend/
├── server.js                        # Entry point – boots Express + MongoDB
└── src/
    ├── App.js                       # Express app, route mounting
    ├── config/
    │   └── db.js                    # MongoDB connection
    ├── models/
    │   ├── user.model.js            # User schema (role: user | admin)
    │   ├── account.model.js         # Account schema (accountNumber, accountType, getBalance)
    │   ├── transactions.model.js    # Transaction schema (type, fromAccount optional)
    │   ├── ledger.model.js          # Immutable double-entry ledger
    │   ├── card.model.js            # Credit/debit card applications
    │   ├── counter.model.js         # Atomic account number generation
    │   └── Black.list.model.js      # JWT blacklist for logout
    ├── controllers/
    │   ├── auth.controller.js       # Register, login, logout
    │   ├── account.controller.js    # Accounts, deposit, lookup, mini-statement
    │   ├── transection.controller.js# Transfer, bill pay, top-up, history
    │   ├── card.controller.js       # Apply for card, list cards
    │   └── admin.controller.js      # Admin: users, transactions, card approvals
    ├── routes/
    │   ├── auth.route.js            # /api/auth
    │   ├── accounts.routes.js       # /api/accounts
    │   ├── transection.routes.js    # /api/transactions
    │   ├── card.routes.js           # /api/cards
    │   └── admin.routes.js          # /api/admin
    └── middleware/
        └── auth.middleware.js       # authMiddleware, adminMiddleware
```

---

## Models

### User (`user.model.js`)
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Required |
| `email` | String | Unique, lowercase |
| `password` | String | bcrypt-hashed, `select: false` |
| `role` | String | `user` \| `admin`, default `user`, `select: false` |

- Password is hashed automatically in a `pre('save')` hook.
- `comparePassword(candidate)` method for login.
- **Change from v1:** `systemuser: Boolean` replaced with `role: String` enum.

---

### Account (`account.model.js`)
| Field | Type | Notes |
|-------|------|-------|
| `user` | ObjectId → User | Required |
| `accountNumber` | String | 10-digit, auto-generated, unique |
| `accountType` | String | `SAVINGS` \| `CURRENT`, default `SAVINGS` |
| `status` | String | `ACTIVE` \| `FROZEN` \| `CLOSED`, default `ACTIVE` |
| `currency` | String | default `PKR` |

- `accountNumber` is generated automatically via a `pre('save')` async hook using the atomic `Counter` document.
- `getBalance()` instance method aggregates all ledger entries for the account: `balance = totalCredit – totalDebit`.
- **Changes from v1:** Added `accountNumber` (auto-gen), `accountType`. Removed dependency on system user for funding.

---

### Transaction (`transactions.model.js`)
| Field | Type | Notes |
|-------|------|-------|
| `fromAccount` | ObjectId → Account | **Optional** (null for deposits) |
| `toAccount` | ObjectId → Account | Required |
| `type` | String | `TRANSFER` \| `DEPOSIT` \| `BILL_PAYMENT` \| `MOBILE_TOPUP` |
| `status` | String | `PENDING` \| `COMPLETED` \| `FAILED` \| `REVERSED` |
| `amount` | Number | Min 1 |
| `description` | String | Biller name, mobile number, etc. |
| `idempotencyKey` | String | Unique — prevents duplicate submissions |

- **Changes from v1:** Added `type`, `description`. Made `fromAccount` optional. Minimum amount raised to 1.

---

### Ledger (`ledger.model.js`)
| Field | Type | Notes |
|-------|------|-------|
| `account` | ObjectId | Immutable |
| `amount` | Number | Immutable |
| `transection` | ObjectId → Transaction | Immutable |
| `type` | String | `DEBIT` \| `CREDIT` |
| `date` | Date | Immutable |

- All pre-hooks (`findOneAndUpdate`, `deleteOne`, etc.) throw an error — ledger entries **cannot be modified or deleted**.
- This is the **single source of truth** for balances.

---

### Card (`card.model.js`) — NEW
| Field | Type | Notes |
|-------|------|-------|
| `user` | ObjectId → User | Required |
| `account` | ObjectId → Account | Required |
| `cardType` | String | `DEBIT` \| `CREDIT` |
| `status` | String | `PENDING` \| `APPROVED` \| `REJECTED` \| `ACTIVE` \| `BLOCKED` |
| `cardNumber` | String | 16-digit, generated on approval, `select: false` |
| `expiryDate` | Date | Set to +5 years on approval |

---

### Counter (`counter.model.js`) — NEW
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Unique key (e.g. `"accountNumber"`) |
| `value` | Number | Atomically incremented via `$inc` |

- Used by `account.model.js` pre-save hook to generate sequential account numbers.

---

## Controllers & Endpoints

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register user, auto-create account, return `accountNumber` |
| POST | `/api/auth/login` | — | Login, return token + account info |
| POST | `/api/auth/logout` | ✅ User | Blacklist token |

**Register Response includes:**
```json
{
  "user": { "id", "email", "name" },
  "account": { "id", "accountNumber", "accountType", "currency" },
  "token": "..."
}
```

---

### Accounts — `/api/accounts`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/accounts` | ✅ User | List all accounts with live balances |
| POST | `/api/accounts` | ✅ User | Create additional account |
| GET | `/api/accounts/balance/:accountId` | ✅ User | Get balance of a specific account |
| **POST** | **`/api/accounts/deposit`** | ✅ User | **Self-service deposit — no system user needed** |
| GET | `/api/accounts/lookup/:accountNumber` | ✅ User | Look up account holder by 10-digit account number |
| GET | `/api/accounts/statement/:accountId` | ✅ User | Mini-statement (last 10 transactions) |

**Deposit body:**
```json
{ "accountId": "<id>", "amount": 5000, "idempotencyKey": "dep-001" }
```

---

### Transactions — `/api/transactions`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/transactions/` | ✅ User | Transfer money by account number |
| POST | `/api/transactions/bill-pay` | ✅ User | Pay a utility bill |
| POST | `/api/transactions/mobile-topup` | ✅ User | Mobile balance top-up |
| GET | `/api/transactions/history/:accountId` | ✅ User | Paginated transaction history |

**Transfer body:**
```json
{ "fromAccountId": "<id>", "toAccountNumber": "0000000002", "amount": 1000, "idempotencyKey": "txn-001" }
```

**Bill pay body:**
```json
{ "accountId": "<id>", "billerName": "LESCO", "referenceNumber": "REF123", "amount": 2500, "idempotencyKey": "bill-001" }
```

**Mobile top-up body:**
```json
{ "accountId": "<id>", "mobileNumber": "03001234567", "network": "Jazz", "amount": 300, "idempotencyKey": "top-001" }
```

**History query params:** `?page=1&limit=20&type=TRANSFER`

---

### Cards — `/api/cards`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/cards/apply` | ✅ User | Apply for DEBIT or CREDIT card |
| GET | `/api/cards/` | ✅ User | List all my cards |

**Apply body:**
```json
{ "accountId": "<id>", "cardType": "DEBIT" }
```

- Duplicate prevention: can't apply for the same card type if one is already `PENDING`, `APPROVED`, or `ACTIVE` on the same account.

---

### Admin Panel — `/api/admin` *(role: admin required)*

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/stats` | Dashboard: total users, accounts, transactions, pending cards |
| GET | `/api/admin/users` | Paginated user list with account balances (`?page&limit&search`) |
| GET | `/api/admin/users/:userId` | Single user — accounts + last 20 transactions |
| GET | `/api/admin/transactions` | All transactions (`?page&limit&type&status`) |
| GET | `/api/admin/cards/pending` | All pending card applications |
| PATCH | `/api/admin/cards/:cardId/approve` | Approve card — generates 16-digit card number + expiry |
| PATCH | `/api/admin/cards/:cardId/reject` | Reject card application |

---

## Middleware

### `authMiddleware`
- Reads JWT from `Authorization: Bearer <token>` header **or** `JWT_TOKEN` cookie.
- Checks token against JWT blacklist.
- Attaches `req.user` for downstream controllers.

### `adminMiddleware`
- Same as `authMiddleware` plus checks `user.role === 'admin'`.
- Returns `403 Forbidden` if the user is not an admin.
- **Replaces the old `systemUserMiddleware`.**

---

## Transaction Flows

### Self-Service Deposit (NEW)
1. User authenticates and POSTs to `/api/accounts/deposit`.
2. Controller verifies account belongs to the logged-in user.
3. Checks idempotency key.
4. Creates `Transaction` document (`type: DEPOSIT`, `fromAccount: null`).
5. Writes a single `CREDIT` ledger entry on the account.
6. Marks transaction `COMPLETED`. Returns new balance.

### User-to-User Transfer
1. Sender provides `fromAccountId` (their own) and `toAccountNumber` (recipient's 10-digit number).
2. Controller looks up recipient account by `accountNumber`.
3. Checks both accounts are `ACTIVE`.
4. Checks idempotency key.
5. Checks sender has sufficient balance (`getBalance()`).
6. Creates `Transaction` (`type: TRANSFER`).
7. Writes two ledger entries: `DEBIT` (sender) + `CREDIT` (receiver).
8. Marks `COMPLETED`. Returns new balance.

### Bill Payment / Mobile Top-up
1. User provides their `accountId`, service details, and idempotency key.
2. Controller verifies account ownership and active status.
3. Checks balance ≥ amount.
4. Creates `Transaction` with matching type and a descriptive `description` field.
5. Writes a single `DEBIT` ledger entry.
6. Marks `COMPLETED`. Returns new balance.

### Card Approval Flow
1. User POSTs `/api/cards/apply` → card created with `status: PENDING`.
2. Admin sees card in `GET /api/admin/cards/pending`.
3. Admin PATCHes `approve` → 16-digit `cardNumber` generated, `expiryDate` set to +5 years, `status: APPROVED`.
4. Admin can also `reject` → `status: REJECTED`.

---

## Idempotency

Every write operation (deposit, transfer, bill pay, top-up) requires a unique `idempotencyKey`.
- If a key already exists and the transaction is `COMPLETED` → returns `409` with the original transaction.
- If in another state → returns `409` with the current status.
- Prevents duplicate charges from network retries or double-clicks.

---

## Ledger Integrity

- All ledger entries are **immutable** — Mongoose pre-hooks on `findOneAndUpdate`, `deleteOne`, `deleteMany`, etc. throw immediately.
- Account balance is always computed live: `balance = Σ CREDIT – Σ DEBIT` on the ledger collection.
- No balance field is stored on the account — the ledger is the single source of truth.

---

## Standalone MongoDB Note

MongoDB multi-document transactions require a replica set. This backend uses **sequential writes** instead, which works on a standalone instance:

1. Create `Transaction` (PENDING)
2. Write ledger entry/entries
3. Mark `Transaction` COMPLETED

**Trade-off:** Not atomic — a crash between steps can leave orphaned documents. For production, deploy MongoDB as a replica set and wrap steps 1–3 in a session transaction.

---

## Setting Up an Admin Account

Since there is no public admin registration route (by design), seed manually:

1. Register a normal user via `/api/auth/register`.
2. In MongoDB Compass or shell:
   ```js
   db.users.updateOne({ email: "admin@bank.com" }, { $set: { role: "admin" } })
   ```
3. Log in — the JWT will carry the admin role for all `/api/admin/...` routes.

---

## Environment Variables (`.env`)

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `PORT` | Server port (default 3000) |

---

## Health Check

```
GET /api/health
→ { "status": "ok", "timestamp": "..." }
```
