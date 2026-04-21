# FreelanceHub Portal

FreelanceHub is a premium full-stack SaaS platform designed to connect Developers and Clients seamlessly. It features two core engines:
1. **Job Marketplace**: Clients post customized tasks and Developers submit proposals with dynamic milestones.
2. **Project Marketplace**: Developers can sell ready-made projects or SaaS boilerplate code directly to Clients.

## Architecture and Tech Stack

**Frontend:**
- React 18 + Vite
- Context API for global state management
- TailwindCSS for utility-first styling with custom themes (Client Blue / Developer Emerald)
- Firebase Storage for direct client-to-cloud media uploads
- Google OAuth Integration for quick sign-ups

**Backend:**
- Node.js + Express.js
- MongoDB & Mongoose ORM
- JWT Authentication (HttpOnly cookies)
- Socket.IO for real-time messaging and notifications
- Razorpay Integration for escrow payments and wallet handling

## Core Workflows

### 1. The Job Bidding Workflow
- **Client Action**: Posts a detailed task description with budget and deadline.
- **Developer Action**: Submits a tailored proposal against the task.
- **Execution**: The client reviews proposals, accepts one, and the agreed amount is locked in **Escrow**.
- **Completion**: The developer delivers the project files or code.
- **Resolution**: Upon client approval, the escrow funds are automatically released to the developer's wallet minus platform commission.

### 2. The Digital Marketplace Workflow
- **Developer Action**: Creates a digital product listing (e.g., UI kit, boilerplate, script) with thumbnails, demo links, and pricing.
- **Admin Review**: Platform admins approve the marketplace listing to maintain quality standards.
- **Client Action**: Client browses the marketplace and purchases the project directly.
- **Delivery**: The client gets instant access to the source code or assets. The developer immediately receives the funds in their wallet.

## Application Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or a Cloud Atlas URI)
- Firebase Project with **Storage enabled** on the Blaze Plan (for image uploads and CORS configured).

### Backend Setup
1. Navigate to the `backend` directory.
2. Run `npm install`.
3. Create a `.env` file based on the provided variables.
4. Run `npm run dev` to start the Express server on `http://localhost:5000`.

### Frontend Setup
1. Navigate to the `frontend` directory.
2. Run `npm install`.
3. Create a `.env` file from `.env.example` and set the `VITE_FIREBASE_*` values.
4. Run `npm run dev` to start the Vite server. 

## Storage Configuration (Critical)
To allow direct image uploads from the frontend, your Firebase Storage bucket must have CORS configured properly.
```bash
gcloud storage buckets update gs://YOUR_BUCKET_NAME.firebasestorage.app --cors-file=cors.json
```

## Security & Access Control
- Admins have access to the `/admin` route which monitors active disputes, marketplace approval queues, and user management.
- Routes are protected via custom `ProtectRoute` components enforcing JWT verification.

---
*This repository is actively maintained for production deployment.*
