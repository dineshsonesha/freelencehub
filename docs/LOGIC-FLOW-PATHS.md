# Complete Logic Flow Paths (Freelance + Marketplace)

This document explains the full logical path of the platform in simple step order, including **Client**, **Developer**, and **Admin** actions.

---

## 1) Users, Roles, and Access Rules

- Roles: `CLIENT`, `DEVELOPER`, `ADMIN`
- Auth required for almost all business routes
- Role checks are enforced on sensitive endpoints (admin actions, client-only actions, developer-only actions)

### Role basics

- **CLIENT**: creates tasks, holds escrow, buys marketplace projects, confirms delivery
- **DEVELOPER**: submits proposals, works on assigned tasks, creates marketplace projects
- **ADMIN**: approves/rejects marketplace listings, manages purchase delivery/release, sees system-wide data

---

## 1A) Production Core Enforcement Rules (Non-Negotiable)

These rules apply to every money-touching and state-changing operation across the platform:

| Rule | Requirement |
|------|-------------|
| Idempotency | Every money-changing API rejects duplicate states with 409 |
| State machine | Enforced at DB + service level, not just in memory |
| Wallet | Ledger-only — never direct balance mutation |
| Admin actions | Must carry `reason`, be logged, reversible where possible |
| Silent fixes | Forbidden — fail loudly, log all anomalies |
| Single source of truth | Status is the DB record, nothing else |

---

## 2) Freelance Task Flow (Client ↔ Developer)

## 2.1 Create task

1. Client logs in
2. Client calls `POST /api/tasks`
3. System validates client role and task data
4. Task created with status `OPEN`

## 2.2 Proposal cycle

1. Developer browses open tasks (`GET /api/tasks`)
2. Developer sends proposal (`POST /api/proposals`)
3. System allows only one proposal per developer per task
4. Proposal starts as `PENDING`
5. Client reviews proposals (`GET /api/proposals/task/:taskId`)

## 2.3 Accept proposal

1. Client accepts one proposal (`PUT /api/proposals/:id/accept`)
2. Accepted proposal status → `ACCEPTED`
3. All other task proposals → `REJECTED`
4. Task stores:
   - selected `developerId`
   - `acceptedBidAmount`
   - `acceptedProposalId`

## 2.4 Escrow hold (payment lock)

1. Client adds wallet funds (`POST /api/wallet/add-funds` or Razorpay verify path)
2. Client holds escrow (`POST /api/wallet/hold-escrow`)
3. Preconditions (all hard-rejected, no soft checks):
   - task owner must be requester
   - task status MUST be exactly `OPEN` — reject any other status
   - **idempotency check**: if task already has `escrowTransactionId` → reject 409
   - developer must already be selected (proposal accepted)
   - wallet balance must be enough
4. System appends `ESCROW_HOLD` entry to wallet ledger (never mutates balance directly)
5. `escrowTransactionId` stored on task record
6. Task status → `PAYMENT_HELD` (task locked)

### Escrow lock contract

```
Client holds escrow
→ idempotency check: reject 409 if escrowTransactionId already exists
→ escrowTransactionId created
→ ESCROW_HOLD appended to ledger
→ task status locked to PAYMENT_HELD
```

## 2.5 Work execution

1. Task can be assigned (`PUT /api/tasks/:id/assign`) if needed, only when `PAYMENT_HELD`
2. Developer works while task is `IN_PROGRESS` (or can submit directly from `PAYMENT_HELD`)
3. Developer submits work (`PUT /api/tasks/:id/submit`)
4. Task status → `SUBMITTED`

## 2.6 Completion and payout

1. Admin releases escrow (`POST /api/wallet/admin-release-escrow`)
2. Preconditions (all hard-rejected):
   - task status MUST be exactly `SUBMITTED`
   - `escrowTransactionId` MUST exist on the task
   - escrow transaction status MUST NOT be `CLOSED` — reject 409 if already released
   - admin MUST supply `reason` in request body
3. System computes:
   - commission = 10%
   - developer payout = 90%
4. System appends three ledger entries atomically:
   - `DEBIT_ESCROW` — closes the held amount
   - `CREDIT_DEVELOPER` — 90% to developer ledger
   - `CREDIT_PLATFORM` — 10% commission to platform
5. Escrow transaction (`escrowTransactionId`) status marked `CLOSED`
6. Admin action recorded in `adminActionLog` (adminId, actionType, entityId, reason, timestamp)
7. Task status → `COMPLETED`

### Admin release contract

```
Admin release:
→ check escrowTransactionId exists         (else: 404)
→ check escrow status != CLOSED            (else: 409 idempotency reject)
→ check task status == SUBMITTED           (else: 400)
→ check reason provided                    (else: 400)
→ create atomically:
   - DEBIT_ESCROW
   - CREDIT_DEVELOPER
   - CREDIT_PLATFORM
→ mark escrowTransactionId as CLOSED
→ write adminActionLog entry
→ task status → COMPLETED
```

## 2.7 Refund path

1. Client can request refund (`POST /api/wallet/refund-escrow`)
2. Preconditions (hard-enforced, no exceptions):
   - task status MUST be exactly `PAYMENT_HELD` or `DISPUTED` — reject all others
   - `escrowTransactionId` MUST exist on the task
   - escrow MUST NOT already be `CLOSED` — reject 409
3. System appends `REFUND` entry to client wallet ledger
4. `escrowTransactionId` marked `CLOSED`
5. Task status → `CANCELLED`

---

## 3) Task Status Transition Map

- `OPEN` → `PAYMENT_HELD`, `CANCELLED`
- `PAYMENT_HELD` → `IN_PROGRESS`, `SUBMITTED`, `CANCELLED`
- `IN_PROGRESS` → `SUBMITTED`, `DISPUTED`
- `SUBMITTED` → `COMPLETED`, `IN_PROGRESS`
- `DISPUTED` → `IN_PROGRESS`, `CANCELLED`

Final statuses:
- `COMPLETED`
- `CANCELLED`

### 3A) Strict Endpoint-Level Status Enforcement

Each endpoint permits exactly one allowed current status. No soft checks. Hard reject otherwise.

| Endpoint | Current status MUST be |
|----------|----------------------|
| `hold-escrow` | `OPEN` |
| `assign developer` | `PAYMENT_HELD` |
| `submitTask` | `IN_PROGRESS` |
| `admin-release-escrow` | `SUBMITTED` |
| `refund-escrow` | `PAYMENT_HELD` or `DISPUTED` |
| `cancel task` | `OPEN` |
| `raise dispute` | `IN_PROGRESS` |
| `admin resolve dispute` | `DISPUTED` |

---

## 3B) Dispute Authority Flow

Disputes are a first-class status with strict ownership at every step.

### Raising a dispute

- **Client OR Developer** can raise a dispute
- Allowed only when task is `IN_PROGRESS` (hard-enforced)
- Task status → `DISPUTED`
- Both parties notified

### Resolving a dispute

- **Only Admin** can resolve a dispute
- Admin must supply `reason` and `resolutionType`
- Action written to `adminActionLog`

### Resolution types

| Type | Effect |
|------|--------|
| `REFUND_CLIENT` | Full escrow returned to client via `REFUND` ledger entry, task → `CANCELLED` |
| `RELEASE_DEVELOPER` | Full release to developer (90%/10% split), task → `COMPLETED` |
| `SPLIT` | Custom split (admin specifies percentages), task → `COMPLETED` |

No resolution can be applied silently or without a logged reason.

---

## 4) Messaging Logic Path (Task Chat)

1. Sender posts message (`POST /api/messages`)
2. System verifies task exists
3. System ensures sender is task client or task developer
4. System ensures receiver is also participant of same task
5. Message saved with `isRead=false`
6. Fetching task messages marks receiver’s unread messages as read (except admin monitoring mode)

Notes:
- If task is missing `developerId`, the request is **rejected with a hard error** and the inconsistency is logged for admin review.
- Silent auto-healing is **forbidden** — it hides data corruption.
- An admin-only repair endpoint exists to correct corrupted task linkage explicitly, always requiring a `reason` and writing to `adminActionLog`.

---

## 5) Review Logic Path

1. Client can review only their own task
2. Task must be `COMPLETED`
3. Only one review per task
4. Review stored with rating/comment
5. Developer rating endpoint calculates average and distribution from visible reviews
6. Admin can hide/unhide reviews

---

## 6) Marketplace Logic Path (Developer Project Selling)

## 6.1 Developer creates listing

1. Developer creates marketplace project (`POST /api/projects`)
2. Project starts as `PENDING_APPROVAL`

## 6.2 Admin moderation

1. Admin views all listings (`GET /api/projects/admin/all`)
2. Admin sets approval (`PATCH /api/projects/admin/:id/approval`)
3. Allowed statuses: `ACTIVE`, `REJECTED`, `DISABLED`
4. Public browse endpoint (`GET /api/projects`) returns only `ACTIVE`

This matches your request: **client can buy only after admin allows project**.

## 6.3 Client purchase

1. Client browses active projects
2. Client buys via wallet (`POST /api/wallet/purchase-project`)
3. Preconditions (hard-rejected):
   - project exists and is `ACTIVE`
   - buyer is not owner
   - buyer wallet has enough balance
   - **idempotency check**: buyer must not already have a non-refunded purchase for this project — reject 409 if duplicate detected
4. Buyer wallet debits via ledger append (`ESCROW_HOLD` entry — never direct mutation)
5. `ProjectPurchase` record created with `escrowTransactionId`
6. Escrow-hold transaction created and linked to purchase

## 6.4 Split by marketplace project type

### A) `CUSTOMIZABLE`

1. Purchase automatically creates linked task
2. Task created with status `PAYMENT_HELD`
3. Purchase status → `TASK_CREATED`
4. Then flow follows normal task lifecycle (`IN_PROGRESS` → `SUBMITTED` → admin release)
5. Admin release endpoint for purchase delegates to task escrow release

### B) `READY_MADE`

1. Purchase status set to `PENDING_DELIVERY`
2. Admin delivers files/links (`POST /api/marketplace/admin/purchases/:id/deliver`)
   - Admin must provide `downloadUrl`, `repoInviteUrl`, and `reason`
   - System stores **immutable delivery record**:
     - `deliveredAt` timestamp
     - `fileChecksum` (hash of delivered asset)
     - `downloadUrl` (immutable after write — no overwrite permitted)
     - `deliveredByAdminId`
   - Action written to `adminActionLog`
3. Purchase status → `DELIVERED`
4. Client confirms receipt (`POST /api/marketplace/purchases/:id/confirm`)
   - Client must confirm explicitly — no auto-release ever
5. Purchase status → `CLIENT_APPROVED`
6. Admin releases payment (`POST /api/marketplace/admin/purchases/:id/release`)
   - Admin must supply `reason`
   - **idempotency check**: reject 409 if `escrowTransactionId` already `CLOSED`
   - Action written to `adminActionLog`
7. Ledger appends atomically: `DEBIT_ESCROW`, `CREDIT_DEVELOPER`, `CREDIT_PLATFORM`
8. Developer wallet credited (90%), platform gets 10%
9. Purchase `escrowTransactionId` marked `CLOSED`
10. Purchase status → `COMPLETED`

---

## 7) Marketplace Purchase Status Path

Common start:
- `PENDING_FULFILLMENT`

`READY_MADE` typical path:
- `PENDING_FULFILLMENT` / `PENDING_DELIVERY` → `DELIVERED` → `CLIENT_APPROVED` → `COMPLETED`

`CUSTOMIZABLE` typical path:
- `PENDING_FULFILLMENT` → `TASK_CREATED` → (task-driven work) → `COMPLETED`

Other possible states:
- `IN_PROGRESS`, `SUBMITTED`, `DISPUTED`, `REFUNDED`

---

## 8) Wallet Ledger Model (Production)

The wallet is **ledger-only**. Balance is never mutated directly. It is always the computed sum of all ledger entries.

```
Balance = SUM(CREDIT entries) - SUM(DEBIT + ESCROW_HOLD entries)
```

Direct balance modification (`balance += x`) is **forbidden** in production.

### 8.1 Allowed ledger entry types

| Type | Direction | Meaning |
|------|-----------|--------|
| `CREDIT` | +balance | Funds added (top-up, payout received) |
| `DEBIT` | -balance | Funds withdrawn |
| `ESCROW_HOLD` | locked | Funds held, not yet released |
| `ESCROW_RELEASE` | +balance | Escrow released to developer |
| `REFUND` | +balance | Held funds returned to client |
| `COMMISSION` | platform entry | Platform fee recorded |
| `DEBIT_ESCROW` | settlement | Closes the held escrow amount |
| `CREDIT_DEVELOPER` | settlement | Developer's 90% payout |
| `CREDIT_PLATFORM` | settlement | Platform's 10% commission |

### 8.2 Add funds

- Appends `CREDIT` entry to ledger
- Razorpay verify path appends `CREDIT` after HMAC signature verification

### 8.3 Task escrow money

1. On hold → append `ESCROW_HOLD` to client ledger
2. On release → append atomically: `DEBIT_ESCROW`, `CREDIT_DEVELOPER`, `CREDIT_PLATFORM`
3. On refund → append `REFUND` to client ledger, close escrow

### 8.4 Marketplace money

1. On purchase → append `ESCROW_HOLD` to buyer ledger
2. On release → append atomically: `DEBIT_ESCROW`, `CREDIT_DEVELOPER`, `CREDIT_PLATFORM`

---

## 9) Auth and Verification Logic Path

1. User can register/login/email-password or Google login
2. Phone verification uses OTP (`/add-phone` + `/verify-phone`)
3. Email verification uses token flow
4. Protected business routes require JWT

---

## 10) Admin Audit Log

Every admin action that changes money, status, or content must be recorded in `adminActionLog`:

| Field | Type | Description |
|-------|------|-------------|
| `adminId` | ObjectId | Who performed the action |
| `actionType` | String | e.g. `RELEASE_ESCROW`, `APPROVE_PROJECT`, `RESOLVE_DISPUTE`, `DELIVER_ASSETS` |
| `entityId` | ObjectId | The task / purchase / project being acted on |
| `reason` | String | Required text — admin must always provide |
| `timestamp` | Date | When action was taken |
| `metadata` | Object | Extra data (amounts, resolution type, file hash, etc.) |

No admin action is accepted without a `reason`. The log is append-only and never deletable.

---

## 11) End-to-End Short Paths (Quick Scenarios)

## Scenario A: Classic freelance job

Client creates task → Developer proposes → Client accepts proposal → Client holds escrow (idempotency check, ESCROW_HOLD ledger entry, task locked) → Developer works → Developer submits (only from `IN_PROGRESS`, hard enforced) → Admin releases with reason (audit logged) → Ledger: DEBIT_ESCROW + CREDIT_DEVELOPER + CREDIT_PLATFORM → escrowTransactionId CLOSED → Task COMPLETED → Client leaves review.

## Scenario B: Marketplace ready-made project

Developer lists project → Admin approves (logged) → Client purchases (idempotency check, ESCROW_HOLD ledger) → Admin delivers assets with checksum + reason (immutable record, logged) → Client confirms explicitly (no auto-release) → Admin releases with reason (logged, idempotency check) → Ledger settlement entries → COMPLETED.

## Scenario C: Marketplace customizable project

Developer lists project → Admin approves (logged) → Client purchases (idempotency check) → System auto-creates task at `PAYMENT_HELD` → Developer works → Developer submits (only from `IN_PROGRESS`) → Admin releases via purchase release endpoint (delegates to task escrow, logs action) → Ledger entries → COMPLETED.

## Scenario D: Dispute and resolution

Client or Developer raises dispute (only allowed from `IN_PROGRESS`) → Task → `DISPUTED` → Both parties notified → Admin reviews → Admin resolves with `resolutionType` + `reason` (logged) → Resolution applied:
- `REFUND_CLIENT`: REFUND ledger entry, task → CANCELLED
- `RELEASE_DEVELOPER`: DEBIT_ESCROW + CREDIT_DEVELOPER + CREDIT_PLATFORM, task → COMPLETED
- `SPLIT`: custom ledger entries, task → COMPLETED
→ escrowTransactionId CLOSED in all cases.

---

## 12) Key Route Families (Reference)

- Users/Auth: `/api/users/*`
- Tasks: `/api/tasks/*`
- Proposals: `/api/proposals/*`
- Wallet/Escrow: `/api/wallet/*`
- Projects (Listings): `/api/projects/*`
- Marketplace Purchase Ops: `/api/marketplace/*`
- Messages: `/api/messages/*`
- Reviews: `/api/reviews/*`