# Project Summary: Freelance + Marketplace Platform

Full-stack MERN platform that combines:
- A freelance job marketplace (clients post tasks, developers submit proposals, escrow-based payments)
- A digital project marketplace (developers list projects, clients purchase, automatic commission)

## Implementation Status

- Core functionality is implemented end-to-end (backend + frontend).
- Frontend production build is verified (`npm.cmd run build`).
- Multi-tab, multi-account usage is supported by storing auth per-tab in `sessionStorage`.

---

## What Was Delivered

### Backend

**Architecture**: Node.js + Express REST API, MongoDB + Mongoose.

**Database models (12)**
1. User
2. DeveloperProfile
3. ClientProfile
4. Task
5. Proposal
6. Project
7. ProjectPurchase
8. Wallet
9. Transaction
10. PlatformCommission
11. Message
12. Review

**Business logic services (7)**
- `userService.js` (auth + profiles)
- `taskService.js` (tasks)
- `proposalService.js` (proposals)
- `projectService.js` (marketplace)
- `walletService.js` (escrow + transactions)
- `reviewService.js` (ratings)
- `messageService.js` (chat)

**Controllers (7)**
- `userController.js`, `taskController.js`, `proposalController.js`, `projectController.js`, `walletController.js`, `reviewController.js`, `messageController.js`

**Routes (7)**
- `/api/users`, `/api/tasks`, `/api/proposals`, `/api/projects`, `/api/wallet`, `/api/reviews`, `/api/messages`

**Middleware**
- `auth.js` (JWT verification)
- `roleCheck.js` (role-based authorization)
- `errorHandler.js` (error normalization)

### Frontend

**Architecture**: React (Vite) SPA with role-based routing and layouts.

**Pages (by area)**

Authentication
- Login, Signup, Auth landing, Admin login

Client
- Dashboard, Post Job, My Jobs, Proposals, Messages, Wallet, Profile, Settings

Developer
- Dashboard, Find Jobs, Job Details, My Proposals, Active Projects, Messages, Wallet, Profile, Stats, Settings, Post Project

Admin
- Dashboard, Manage Users, Monitor Tasks, Messages, Commissions, Stats, Settings

Marketplace
- Projects listing, Project details

Common
- Task messaging UI and shared wallet/transaction views

**Core UI building blocks**
- Role-based navigation
- Protected route wrapper
- `AuthContext` for global auth state

---

## Functional Scope

### Client capabilities
- Register/login and manage profile
- Post tasks and manage task lifecycle
- Review proposals and accept/reject
- Fund escrow, release payments, and request refunds (where supported)
- Message developers per task
- View wallet balance and transactions
- Browse marketplace and purchase projects

### Developer capabilities
- Register/login and manage developer profile/portfolio
- Browse tasks and view details
- Submit proposals and track statuses
- Work on accepted projects/tasks
- List marketplace projects and receive earnings
- Message clients per task
- View wallet balance and transactions

### Admin capabilities
- Monitor platform activity (users, tasks, messaging)
- View commission totals and related wallet activity
- Manage users (e.g., block/update access) where supported

---

## Payment Model (Escrow + Commission)

**Commission**: 10% platform fee.

Escrow example
```
Client posts job (₹50,000)
  -> Developer bids (₹45,000)
  -> Client funds escrow
  -> Work submitted
  -> Client releases payment

Platform commission (10%): ₹5,000
Developer net: ₹45,000
```

Marketplace example
```
Developer lists project (₹15,000)
  -> Client purchases

Platform commission (10%): ₹1,500
Developer net: ₹13,500
```

---

## Security & Quality Controls

- Password hashing with bcryptjs
- JWT-based authentication
- Role-based access control (RBAC)
- Server-side input validation via Mongoose schema validators
- CORS configured on API

Note: this repository currently does not include an automated test suite (`backend/package.json` has no tests configured).

---

## Repository Structure

```
sem4-mmp/
  backend/
    server.js
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
  frontend/
    src/
      api/
      components/
      context/
      layouts/
      pages/
      services/
  docs/
    ARCHITECTURE.md
    API-TESTING.md
    DEPLOYMENT.md
    TROUBLESHOOTING.md
    entity-mapping.md
    PROJECT-SUMMARY.md
```

---

## Quick Start (Local)

Backend
```bash
cd backend
npm install
npm run dev
```
API: `http://localhost:5000/api`

Frontend
```bash
cd frontend
npm install
npm run dev
```
App: `http://localhost:5173`

Windows PowerShell note:
- If PowerShell blocks `npm` scripts, use `npm.cmd` (example: `npm.cmd run dev`).

---

## Documentation

- See `docs/ARCHITECTURE.md` for system design and API details.
- See `docs/API-TESTING.md` for cURL/Postman testing scenarios.
- See `docs/DEPLOYMENT.md` for deployment guidance.
- See `docs/TROUBLESHOOTING.md` for common setup/runtime issues.
     (1) ──→ (M) Review

