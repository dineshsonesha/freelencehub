# 🚀 Freelance + Marketplace Platform
## Complete Full-Stack Architecture Documentation

> A production-ready freelance platform combining Upwork-style job marketplace with Gumroad-style project marketplace.

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Tech Stack](#tech-stack)
3. [Database Architecture](#database-architecture)
4. [Backend API Endpoints](#backend-api-endpoints)
5. [Frontend Architecture](#frontend-architecture)
6. [Escrow & Payment Flow](#escrow--payment-flow)
7. [Authentication & Authorization](#authentication--authorization)
8. [Setup & Installation](#setup--installation)
9. [Key Features](#key-features)

---

## 🎯 System Overview

### Architecture Pattern
- **Backend**: RESTful API built with Node.js + Express
- **Frontend**: React SPA with React Router
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based stateless auth
- **Payment System**: Escrow with 10% platform commission

### User Roles
1. **CLIENT** - Posts jobs, hires developers, pays via escrow
2. **DEVELOPER** - Finds jobs, submits proposals, sells projects
3. **ADMIN** - Platform monitoring and management

---

## 🛠️ Tech Stack

### Backend
```json
{
  "runtime": "Node.js",
  "framework": "Express.js",
  "database": "MongoDB",
  "odm": "Mongoose",
  "auth": "JWT (jsonwebtoken)",
  "encryption": "bcryptjs",
  "validation": "Built-in Mongoose validators"
}
```

### Frontend
```json
{
  "framework": "React 18",
  "routing": "React Router DOM v6",
  "forms": "React Hook Form",
  "styling": "Tailwind CSS",
  "notifications": "SweetAlert2",
  "bundler": "Vite"
}
```

---

## 🗄️ Database Architecture

### Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│    User     │◄───────►│ DeveloperProfile │         │   Wallet    │
│             │         └──────────────────┘         │             │
│ - id        │         ┌──────────────────┐         │ - userId    │
│ - email     │◄───────►│  ClientProfile   │         │ - balance   │
│ - role      │         └──────────────────┘         └─────────────┘
│ - password  │                                              ▲
└──────┬──────┘                                              │
       │                                                     │
       │         ┌──────────────┐                 ┌──────────────┐
       ├────────►│     Task     │◄───────────────►│ Transaction  │
       │         │              │                 │              │
       │         │ - clientId   │                 │ - type       │
       │         │ - developerId│                 │ - amount     │
       │         │ - budget     │                 │ - status     │
       │         │ - status     │                 └──────────────┘
       │         └──────┬───────┘
       │                │
       │                │
       │         ┌──────▼───────┐
       ├────────►│   Proposal   │
       │         │              │
       │         │ - taskId     │
       │         │ - developerId│
       │         │ - bidAmount  │
       │         │ - status     │
       │         └──────────────┘
       │
       │         ┌──────────────┐         ┌──────────────────┐
       ├────────►│   Project    │◄───────►│ ProjectPurchase  │
       │         │              │         │                  │
       │         │ - ownerId    │         │ - projectId      │
       │         │ - price      │         │ - buyerId        │
       │         │ - category   │         │ - commission     │
       │         └──────────────┘         │ - netAmount      │
       │                                  └──────────────────┘
       │
       │         ┌──────────────┐
       └────────►│    Review    │
                 │              │
                 │ - taskId     │
                 │ - clientId   │
                 │ - developerId│
                 │ - rating     │
                 └──────────────┘
```

### Core Entities

#### 1. **User**
```javascript
{
  name: String,
  email: String (unique),
  phone: String,
  password: String (hashed),
  role: Enum['CLIENT', 'DEVELOPER', 'ADMIN'],
  createdAt: Date
}
```

#### 2. **Task** (Freelance Job)
```javascript
{
  clientId: ObjectId → User,
  developerId: ObjectId → User (nullable),
  title: String,
  description: String,
  budget: Number,
  duration: String,
  techSkills: [String],
  status: Enum[
    'OPEN',
    'PAYMENT_HELD',
    'IN_PROGRESS',
    'SUBMITTED',
    'COMPLETED',
    'DISPUTED',
    'CANCELLED'
  ],
  createdAt: Date
}
```

#### 3. **Proposal**
```javascript
{
  taskId: ObjectId → Task,
  developerId: ObjectId → User,
  bidAmount: Number,
  deliveryTime: String,
  message: String,
  status: Enum['PENDING', 'ACCEPTED', 'REJECTED'],
  createdAt: Date
}
```

#### 4. **Project** (Marketplace Item)
```javascript
{
  ownerId: ObjectId → User (DEVELOPER),
  title: String,
  description: String,
  techStack: [String],
  githubLink: String,
  demoLink: String,
  images: [String],
  price: Number,
  category: String,
  status: Enum['ACTIVE', 'DISABLED'],
  createdAt: Date
}
```

#### 5. **Wallet**
```javascript
{
  userId: ObjectId → User (unique),
  balance: Number (default: 0)
}
```

#### 6. **Transaction**
```javascript
{
  fromUserId: ObjectId → User,
  toUserId: ObjectId → User,
  amount: Number,
  type: Enum[
    'ESCROW_HOLD',
    'ESCROW_RELEASE',
    'MARKETPLACE_SALE',
    'MARKETPLACE_PAYOUT',
    'COMMISSION',
    'REFUND'
  ],
  referenceType: Enum['TASK', 'PROJECT'],
  referenceId: ObjectId,
  status: Enum['PENDING', 'COMPLETED'],
  createdAt: Date
}
```

#### 7. **Message** (Task-based Communication)
```javascript
{
  taskId: ObjectId → Task,
  senderId: ObjectId → User,
  receiverId: ObjectId → User,
  message: String,
  isRead: Boolean,
  createdAt: Date
}
```

---

## 🔌 Backend API Endpoints

### Base URL: `http://localhost:5000/api`

### 🔐 Authentication

#### Register
```http
POST /users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123",
  "role": "DEVELOPER",
  "profileData": {
    "skills": ["React", "Node.js"],
    "experience": "3 years",
    "githubId": "johndoe",
    "portfolioLink": "https://portfolio.com",
    "bio": "Full-stack developer"
  }
}

Response: 201 Created
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 👤 User Profile

#### Get Current User Profile
```http
GET /users/profile
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "user": { ... },
    "profile": { ... }
  }
}
```

#### Update Profile
```http
PUT /users/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "skills": ["React", "Vue", "Node.js"],
  "experience": "4 years"
}
```

### 💼 Tasks (Jobs)

#### Create Task (CLIENT only)
```http
POST /tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Build React App",
  "description": "Need a developer to build...",
  "budget": 50000,
  "duration": "2 weeks",
  "techSkills": ["React", "Node.js"]
}

Response: 201 Created
```

#### Get All Tasks
```http
GET /tasks?status=OPEN&techSkills=React,Node.js
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": [...]
}
```

#### Get Task by ID
```http
GET /tasks/{taskId}
Authorization: Bearer {token}
```

#### Update Task Status
```http
PUT /tasks/{taskId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

### 📝 Proposals

#### Create Proposal (DEVELOPER only)
```http
POST /proposals
Authorization: Bearer {token}
Content-Type: application/json

{
  "taskId": "64abc123...",
  "bidAmount": 45000,
  "deliveryTime": "10 days",
  "message": "I can deliver this project..."
}

Response: 201 Created
```

#### Get Proposals for Task
```http
GET /proposals/task/{taskId}
Authorization: Bearer {token}
```

#### Accept Proposal (CLIENT only)
```http
PUT /proposals/{proposalId}/accept
Authorization: Bearer {token}

Response: 200 OK
```

### 🛍️ Marketplace Projects

#### Create Project (DEVELOPER only)
```http
POST /projects
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "E-commerce Template",
  "description": "Full-featured e-commerce...",
  "techStack": ["React", "Node.js", "MongoDB"],
  "githubLink": "https://github.com/...",
  "demoLink": "https://demo.com",
  "price": 15000,
  "category": "Web Development"
}

Response: 201 Created
```

#### Get All Projects
```http
GET /projects?category=Web&techStack=React&minPrice=1000&maxPrice=50000
Authorization: Bearer {token}
```

#### Get Project by ID
```http
GET /projects/{projectId}
Authorization: Bearer {token}
```

### 💰 Wallet & Transactions

#### Get Wallet Balance
```http
GET /wallet
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": {
    "userId": "...",
    "balance": 75000
  }
}
```

#### Add Funds
```http
POST /wallet/add-funds
Authorization: Bearer {token}
Content-Type: application/json

{
  "amount": 10000
}
```

#### Hold Escrow (CLIENT - after accepting proposal)
```http
POST /wallet/hold-escrow
Authorization: Bearer {token}
Content-Type: application/json

{
  "taskId": "64abc123..."
}

Process:
1. Deduct budget from client wallet
2. Create ESCROW_HOLD transaction
3. Update task status to PAYMENT_HELD
```

#### Release Escrow (CLIENT - after developer submits work)
```http
POST /wallet/release-escrow
Authorization: Bearer {token}
Content-Type: application/json

{
  "taskId": "64abc123..."
}

Process:
1. Calculate commission (10%)
2. Add net amount to developer wallet
3. Create ESCROW_RELEASE transaction
4. Record platform commission
5. Update task status to COMPLETED
```

#### Purchase Project
```http
POST /wallet/purchase-project
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "64xyz789..."
}

Process:
1. Deduct price from buyer wallet
2. Calculate commission (10%)
3. Add net amount to seller wallet
4. Create purchase record
5. Record platform commission
```

#### Get Transaction History
```http
GET /wallet/transactions
Authorization: Bearer {token}
```

### ⭐ Reviews

#### Create Review (CLIENT only, after task completion)
```http
POST /reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "taskId": "64abc123...",
  "developerId": "64def456...",
  "rating": 5,
  "comment": "Excellent work!"
}

Response: 201 Created
```

#### Get Developer Reviews & Rating
```http
GET /reviews/developer/{developerId}
GET /reviews/developer/{developerId}/rating

Response: 200 OK
{
  "success": true,
  "data": {
    "averageRating": "4.75",
    "totalReviews": 28
  }
}
```

### 💬 Messaging

#### Send Message
```http
POST /messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "taskId": "64abc123...",
  "receiverId": "64def456...",
  "message": "Hello, can we discuss the requirements?"
}
```

#### Get Messages by Task
```http
GET /messages/task/{taskId}
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "senderId": { "name": "John" },
      "message": "Hello!",
      "isRead": true,
      "createdAt": "2026-02-20T10:30:00Z"
    }
  ]
}
```

#### Get All Conversations
```http
GET /messages/conversations
Authorization: Bearer {token}
```

---

## 🎨 Frontend Architecture

### Folder Structure
```
frontend/src/
├── api/                    # API client functions
│   ├── auth.api.js
│   ├── task.api.js
│   ├── proposal.api.js
│   ├── project.api.js
│   ├── wallet.api.js
│   ├── review.api.js
│   └── message.api.js
├── components/             # Reusable components
│   └── Navigation.jsx
├── context/                # React Context
│   └── AuthContext.jsx
├── pages/                  # Page components
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Signup.jsx
│   ├── developer/
│   │   ├── DeveloperProfile.jsx
│   │   ├── FindJobs.jsx
│   │   ├── JobDetails.jsx
│   │   └── PostProject.jsx
│   ├── client/
│   │   ├── ClientProfile.jsx
│   │   ├── PostJob.jsx
│   │   ├── MyJobs.jsx
│   │   └── Proposals.jsx
│   ├── marketplace/
│   │   ├── Projects.jsx
│   │   └── ProjectDetails.jsx
│   ├── Wallet.jsx
│   └── TaskMessaging.jsx
├── utils/
│   └── ProtectedRoute.jsx
├── App.jsx
└── main.jsx
```

### Routing Strategy

#### Public Routes
- `/login` - User login
- `/signup` - User registration

#### Developer Routes (Protected)
- `/developer/profile` - Developer profile management
- `/developer/find-jobs` - Browse available jobs
- `/developer/job/:taskId` - View job details & submit proposal
- `/developer/post-project` - List project in marketplace

#### Client Routes (Protected)
- `/client/profile` - Client profile management
- `/client/post-job` - Create new job posting
- `/client/my-jobs` - View posted jobs
- `/client/proposals/:taskId` - View & manage proposals

#### Common Routes (Protected)
- `/marketplace/projects` - Browse marketplace projects
- `/marketplace/project/:projectId` - View project details
- `/wallet` - Manage wallet & view transactions
- `/task/:taskId/messages` - Task-based messaging

### State Management

#### AuthContext
```javascript
{
  user: {
    id: string,
    name: string,
    email: string,
    role: 'CLIENT' | 'DEVELOPER',
    ...
  },
  token: string,
  loading: boolean,
  isAuthenticated: boolean,
  login: (userData, token) => void,
  logout: () => void,
  updateUser: (userData) => void
}
```

### Protected Routes Implementation
```javascript
<ProtectedRoute allowedRoles={['DEVELOPER']}>
  <FindJobs />
</ProtectedRoute>
```

---

## 💵 Escrow & Payment Flow

### Task Escrow Flow

```
1. CLIENT posts job
   └─> Task created with status: OPEN

2. DEVELOPER submits proposal
   └─> Proposal created with status: PENDING

3. CLIENT accepts proposal
   ├─> Proposal status: ACCEPTED
   ├─> Other proposals: REJECTED
   └─> CLIENT must hold escrow

4. CLIENT holds escrow
   ├─> Wallet balance -= budget
   ├─> Transaction created (ESCROW_HOLD)
   └─> Task status: PAYMENT_HELD

5. CLIENT assigns developer
   └─> Task status: IN_PROGRESS

6. DEVELOPER completes & submits
   └─> Task status: SUBMITTED

7. CLIENT releases escrow
   ├─> Commission = budget × 10%
   ├─> Net amount = budget - commission
   ├─> Developer wallet += net amount
   ├─> Platform commission recorded
   ├─> Transactions created:
   │   ├─> ESCROW_RELEASE (to developer)
   │   └─> COMMISSION (to platform)
   └─> Task status: COMPLETED

8. CLIENT can leave review
   └─> Review created
```

### Marketplace Purchase Flow

```
1. DEVELOPER creates project
   └─> Project status: ACTIVE

2. BUYER purchases project
   ├─> Buyer wallet -= price
   ├─> Commission = price × 10%
   ├─> Net amount = price - commission
   ├─> Seller wallet += net amount
   ├─> Purchase record created
   ├─> Platform commission recorded
   └─> Transactions created:
       ├─> MARKETPLACE_PAYOUT (to seller)
       └─> COMMISSION (to platform)
```

### Commission Model
- **Rate**: 10% on all transactions
- **Task Escrow**: Deducted when escrow is released
- **Marketplace**: Deducted when project is purchased
- **Storage**: Tracked in `PlatformCommission` collection

---

## 🔒 Authentication & Authorization

### JWT Token Strategy

#### Token Generation
```javascript
jwt.sign({ userId }, process.env.JWT_SECRET, {
  expiresIn: '30d'
})
```

#### Token Storage
- **Location**: `localStorage` in browser
- **Header**: `Authorization: Bearer {token}`

#### Middleware Protection
```javascript
// Backend middleware
const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = decoded;
  next();
};
```

### Role-Based Access Control

#### Backend
```javascript
const roleCheck = (allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};
```

#### Frontend
```javascript
<ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
  <Component />
</ProtectedRoute>
```

---

## 🚀 Setup & Installation

### Prerequisites
```bash
- Node.js >= 16.x
- MongoDB >= 5.x
- npm or yarn
```

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/freelance-portal
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:5173
```

4. **Start MongoDB**
```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
```

5. **Run the server**
```bash
# Development
npm run dev

# Production
npm start
```

Server runs on: `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```env
VITE_API_URL=http://localhost:5000/api
```

4. **Run development server**
```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

5. **Build for production**
```bash
npm run build
```

---

## ✨ Key Features

### For Clients
- ✅ Post job listings with budget & requirements
- ✅ Receive & review developer proposals
- ✅ Accept proposals & hold payment in escrow
- ✅ Assign developers to tasks
- ✅ Release payment after work completion
- ✅ Leave reviews & ratings
- ✅ Browse & purchase marketplace projects
- ✅ Real-time messaging with developers

### For Developers
- ✅ Browse available jobs with filters
- ✅ Submit competitive proposals
- ✅ Track proposal status
- ✅ Receive payments via escrow
- ✅ List ready-made projects for sale
- ✅ Earn from marketplace sales (90% after commission)
- ✅ Build reputation through reviews
- ✅ Real-time messaging with clients

### Platform Features
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Escrow payment system
- ✅ 10% platform commission
- ✅ Wallet management
- ✅ Transaction history
- ✅ Task-based messaging
- ✅ Review & rating system
- ✅ Responsive design
- ✅ Dark mode support

---

## 📊 Business Logic

### Task Status Transitions
```
OPEN
  ↓ (hold escrow)
PAYMENT_HELD
  ↓ (assign developer)
IN_PROGRESS
  ↓ (developer submits)
SUBMITTED
  ↓ (client releases escrow)
COMPLETED

Alternative flows:
- OPEN → CANCELLED
- PAYMENT_HELD → CANCELLED (with refund)
- IN_PROGRESS → DISPUTED
```

### Proposal Status
- **PENDING**: Awaiting client review
- **ACCEPTED**: Client accepted (only one per task)
- **REJECTED**: Client rejected

### Transaction Types
- **ESCROW_HOLD**: Client holds payment
- **ESCROW_RELEASE**: Payment released to developer
- **MARKETPLACE_SALE**: Client purchases project
- **MARKETPLACE_PAYOUT**: Payment to project owner
- **COMMISSION**: Platform fee (10%)
- **REFUND**: Escrow refunded to client

---

## 🎯 Production Considerations

### Security
- ✅ Password hashing with bcryptjs
- ✅ JWT token expiration
- ✅ Input validation
- ✅ Role-based authorization
- ⚠️ TODO: Rate limiting
- ⚠️ TODO: HTTPS enforcement
- ⚠️ TODO: SQL injection protection (using Mongoose)

### Performance
- ✅ Database indexing
- ✅ Mongoose query optimization
- ⚠️ TODO: Response caching
- ⚠️ TODO: Image optimization
- ⚠️ TODO: CDN integration

### Scalability
- ✅ Stateless authentication
- ✅ RESTful API design
- ⚠️ TODO: Message queue for emails
- ⚠️ TODO: WebSocket for real-time messaging
- ⚠️ TODO: Microservices architecture

---

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## 🔄 Integration Flow Example

### Complete Job Listing → Payment Flow

```javascript
// 1. Client posts job
POST /api/tasks
{
  "title": "Build React App",
  "budget": 50000,
  ...
}

// 2. Developer views jobs
GET /api/tasks?status=OPEN

// 3. Developer submits proposal
POST /api/proposals
{
  "taskId": "...",
  "bidAmount": 45000,
  ...
}

// 4. Client views proposals
GET /api/proposals/task/{taskId}

// 5. Client accepts proposal
PUT /api/proposals/{proposalId}/accept

// 6. Client holds escrow
POST /api/wallet/hold-escrow
{
  "taskId": "..."
}

// 7. Client assigns developer
PUT /api/tasks/{taskId}/assign
{
  "developerId": "..."
}

// 8. Work happens...
// Developer updates task status to SUBMITTED
PUT /api/tasks/{taskId}/status
{
  "status": "SUBMITTED"
}

// 9. Client releases payment
POST /api/wallet/release-escrow
{
  "taskId": "..."
}

// 10. Client leaves review
POST /api/reviews
{
  "taskId": "...",
  "developerId": "...",
  "rating": 5,
  "comment": "Great work!"
}
```

---

## 🎨 UI/UX Features

- **Responsive Design**: Mobile, tablet, desktop optimized
- **Dark Mode**: Full dark theme support
- **Loading States**: Smooth loading indicators
- **Form Validation**: Real-time validation with error messages
- **Toast Notifications**: SweetAlert2 for user feedback
- **Protected Routes**: Automatic redirection for unauthorized access
- **Navigation**: Role-based navigation menu
- **Filters**: Advanced filtering for jobs & projects

---

## 📖 Future Enhancements

1. **Admin Dashboard**
   - Platform analytics
   - User management
   - Commission reports

2. **Real-time Messaging**
   - WebSocket integration
   - Typing indicators
   - File sharing

3. **Advanced Search**
   - Elasticsearch integration
   - Full-text search
   - Faceted search

4. **Payment Gateway**
   - Stripe/Razorpay integration
   - Multiple currencies
   - Automated payouts

5. **Notifications**
   - Email notifications
   - Push notifications
   - In-app notifications

6. **File Management**
   - Cloud storage (AWS S3)
   - Project file delivery
   - Portfolio uploads

---

## 👥 Contact & Support

For questions or issues:
- Review the code comments
- Check API documentation
- Test endpoints with Postman
- Verify environment variables

---

**Built with ❤️ for Production-Ready Freelance Platforms**
