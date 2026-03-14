# FreelanceHub

FreelanceHub is a full-stack freelance platform with two core modules:

- Job marketplace (client posts tasks, developer sends proposals)
- Project marketplace (developer sells ready projects)

This repository contains both frontend and backend applications.

## 1) Project Summary

FreelanceHub supports three roles:

- Client
- Developer
- Admin

Main capabilities:

- Authentication and role-based access
- Task lifecycle with proposal workflow
- Escrow and wallet flow
- Marketplace listing, purchase, and review flow
- Real-time messaging and notifications
- Profile management for client and developer

## 2) Tech Stack

Frontend:

- React + Vite
- TailwindCSS
- MUI + Lucide icons
- SweetAlert2
- Socket.IO client

Backend:

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Socket.IO
- Razorpay integration

## 3) Quick Start

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on Vite default port (usually `http://localhost:5173`).
Backend runs on `http://localhost:5000`.

## 4) Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# Optional integrations
GOOGLE_CLIENT_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SID=
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 5) High-Level Workflow

### Job Workflow

1. Client posts task
2. Developers submit proposals
3. Client accepts one proposal
4. Escrow is held
5. Developer completes and submits work
6. Client/Admin resolves payment release

### Marketplace Workflow

1. Developer creates project listing
2. Admin reviews/approves listing
3. Client buys project
4. Commission is applied
5. Buyer can access delivered assets and review

## 6) API Modules (Overview)

- `/api/users` – auth, profile, public profile views
- `/api/tasks` – task CRUD and status flows
- `/api/proposals` – proposal operations
- `/api/wallet` – wallet, escrow, transactions, Razorpay wallet operations
- `/api/projects` – marketplace listing and purchases
- `/api/messages` – task messaging/support messaging
- `/api/notifications` – notification listing/read status
- `/api/disputes`, `/api/monitoring`, `/api/admin`

## 7) Folder Structure

```text
freelencer_portal/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── shared/
│   │   └── utils/
│   └── index.html
└── docs/
    └── images/
```

## 8) UI Screens (Report View)

Developer Profile (placeholder image):

![Developer Profile](docs/images/developer-profile.svg)

Client Profile (placeholder image):

![Client Profile](docs/images/client-profile.svg)

Note: Replace these placeholder files with real screenshots when you are ready.

## 9) Build Commands

Frontend production build:

```bash
cd frontend
npm run build
```

Backend run:

```bash
cd backend
npm run start
```

## 10) Current Status

- Profile UI has been redesigned for both client and developer
- Role-based visual theme is applied (client blue, developer green)
- Toast overlap with fixed navbar has been resolved
- Backend request size limit is increased for profile image updates

---

If you want, the next step can be adding a short API table (method + endpoint + role) to this README.
