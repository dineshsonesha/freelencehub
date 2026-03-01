# Freelance Portal Backend

Backend API for a freelance portal with marketplace functionality, escrow system, and wallet management.

## Features

- **User Management**: Registration, authentication, and profile management for clients, developers, and admins
- **Task System**: Clients post tasks, developers submit proposals
- **Proposal Management**: Developers bid on tasks with custom proposals
- **Escrow System**: Secure payment holding and release mechanism
- **Marketplace**: Developers can sell projects
- **Wallet System**: Internal wallet for transactions
- **Review System**: Clients can review completed work
- **Platform Commission**: Automatic 10% commission on all transactions

## Architecture

Clean layered architecture:
- **Models**: Database schemas
- **Services**: Business logic
- **Controllers**: Request/response handling
- **Routes**: API endpoints
- **Middleware**: Authentication, authorization, error handling

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
   - MongoDB connection string
   - JWT secret key
   - Port number

5. Start the server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/developers` - Get all developers
- `GET /api/users/:id` - Get user by ID

### Tasks
- `POST /api/tasks` - Create new task (CLIENT only)
- `GET /api/tasks` - Get all tasks (with filters)
- `GET /api/tasks/my-tasks` - Get my posted tasks
- `GET /api/tasks/my-assigned` - Get tasks assigned to me
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id/status` - Update task status
- `PUT /api/tasks/:id/assign` - Assign developer to task
- `DELETE /api/tasks/:id` - Delete task

### Proposals
- `POST /api/proposals` - Submit proposal (DEVELOPER only)
- `GET /api/proposals/my-proposals` - Get my proposals
- `GET /api/proposals/task/:taskId` - Get proposals for a task
- `GET /api/proposals/:id` - Get proposal by ID
- `PUT /api/proposals/:id/accept` - Accept proposal (CLIENT only)
- `PUT /api/proposals/:id/reject` - Reject proposal (CLIENT only)
- `PUT /api/proposals/:id` - Update proposal
- `DELETE /api/proposals/:id` - Delete proposal

### Projects (Marketplace)
- `POST /api/projects` - Create project (DEVELOPER only)
- `GET /api/projects` - Get all active projects (with filters)
- `GET /api/projects/my-projects` - Get my projects
- `GET /api/projects/my-purchases` - Get my purchases
- `GET /api/projects/:id` - Get project by ID
- `GET /api/projects/:id/purchases` - Get project purchases
- `PUT /api/projects/:id` - Update project
- `PUT /api/projects/:id/toggle-status` - Toggle ACTIVE/DISABLED
- `DELETE /api/projects/:id` - Delete project

### Wallet
- `GET /api/wallet` - Get my wallet
- `POST /api/wallet/add-funds` - Add funds to wallet
- `POST /api/wallet/hold-escrow` - Hold escrow for task
- `POST /api/wallet/release-escrow` - Release escrow to developer
- `POST /api/wallet/refund-escrow` - Refund escrow to client
- `POST /api/wallet/purchase-project` - Purchase marketplace project
- `POST /api/wallet/withdraw` - Withdraw funds
- `GET /api/wallet/transactions` - Get transaction history

### Reviews
- `POST /api/reviews` - Create review (CLIENT only)
- `GET /api/reviews/my-reviews` - Get my reviews
- `GET /api/reviews/developer/:developerId` - Get developer reviews
- `GET /api/reviews/developer/:developerId/rating` - Get developer rating
- `GET /api/reviews/:id` - Get review by ID

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Task Workflow

1. Client creates task (Status: OPEN)
2. Developers submit proposals
3. Client accepts a proposal
4. Client holds escrow payment (Status: PAYMENT_HELD)
5. Client assigns developer (Status: IN_PROGRESS)
6. Developer submits work (Status: SUBMITTED)
7. Client releases escrow (Status: COMPLETED)
8. Platform takes 10% commission

## Marketplace Workflow

1. Developer creates project (Status: ACTIVE)
2. Buyer purchases project
3. Payment deducted from buyer wallet
4. 10% commission taken by platform
5. 90% added to developer wallet

## Database Models

All models follow the entity-mapping.md specification exactly:
- User
- DeveloperProfile
- ClientProfile
- Task
- Proposal
- Project
- ProjectPurchase
- Wallet
- Transaction
- PlatformCommission
- Review

## Environment Variables

Required variables in `.env`:
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)
- `TWILIO_ACCOUNT_SID` - Twilio Account SID (for phone OTP)
- `TWILIO_AUTH_TOKEN` - Twilio Auth Token
- `TWILIO_VERIFY_SID` - Twilio Verify Service SID

### Twilio Trial Note

If you are using a Twilio **trial** account, OTP SMS can only be sent to verified destination numbers.
If you get this error:

`The phone number is unverified. Trial accounts cannot send messages to unverified numbers...`

verify the destination number at:

`https://twilio.com/user/account/phone-numbers/verified`

## Technologies

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## License

ISC
