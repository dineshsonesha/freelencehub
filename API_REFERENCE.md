# 📡 API Reference Guide

Complete API documentation for the Freelancer Portal.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "CLIENT" // or "DEVELOPER"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "...", "role": "CLIENT" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Profile
```http
GET /api/auth/profile
```
**Requires:** Authentication

---

## 📋 Task Endpoints

### Create Task (Client only)
```http
POST /api/tasks
```
**Requires:** CLIENT role

**Body:**
```json
{
  "title": "Build a website",
  "description": "Need a responsive e-commerce website",
  "budget": 1000,
  "duration": "2 weeks",
  "techSkills": ["React", "Node.js", "MongoDB"]
}
```

### Get All Tasks
```http
GET /api/tasks
```
**Query params:** `?status=OPEN&limit=10`

### Assign Developer to Task
```http
POST /api/tasks/:taskId/assign
```
**Body:**
```json
{
  "developerId": "developer-user-id"
}
```

### Update Task Status
```http
PATCH /api/tasks/:taskId/status
```
**Body:**
```json
{
  "status": "IN_PROGRESS"
}
```

---

## 💼 Proposal Endpoints

### Submit Proposal (Developer only)
```http
POST /api/proposals
```
**Requires:** DEVELOPER role

**Body:**
```json
{
  "taskId": "task-id",
  "bidAmount": 900,
  "deliveryTime": "10 days",
  "message": "I can deliver this project..."
}
```

### Update Proposal Status (Client only)
```http
PATCH /api/proposals/:proposalId/status
```
**Body:**
```json
{
  "status": "ACCEPTED" // or "REJECTED"
}
```

---

## 🛍️ Marketplace Project Endpoints

### Create Project (Developer only)
```http
POST /api/projects
```
**Body:**
```json
{
  "title": "E-commerce Template",
  "description": "Full-stack template...",
  "techStack": ["React", "Node.js"],
  "githubLink": "https://github.com/...",
  "demoLink": "https://demo.example.com",
  "price": 199,
  "category": "Web Development"
}
```

### Get All Projects
```http
GET /api/projects
```

---

## 💰 Wallet & Payment Endpoints

### Get Wallet Balance
```http
GET /api/wallet/balance
```

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 5000
  }
}
```

### Add Funds
```http
POST /api/wallet/add-funds
```
**Body:**
```json
{
  "amount": 1000
}
```

### Get Transaction History
```http
GET /api/wallet/transactions
```

### Process Escrow Hold
```http
POST /api/wallet/escrow/hold
```
**Body:**
```json
{
  "taskId": "task-id",
  "amount": 1000
}
```

### Release Escrow Payment
```http
POST /api/wallet/escrow/release
```
**Body:**
```json
{
  "taskId": "task-id",
  "developerId": "developer-id"
}
```

---

## 💬 Messaging Endpoints

### Create Conversation
```http
POST /api/messages/conversations
```
**Body:**
```json
{
  "participantId": "user-id",
  "type": "DIRECT",
  "taskId": "task-id" // optional
}
```

### Get User's Conversations
```http
GET /api/messages/conversations
```

### Send Message
```http
POST /api/messages
```
**Body:**
```json
{
  "conversationId": "conv-id",
  "content": "Hello, how are you?",
  "messageType": "TEXT"
}
```

### Get Conversation Messages
```http
GET /api/messages/conversations/:conversationId
```
**Query params:** `?limit=50&skip=0`

### Mark Messages as Read
```http
PATCH /api/messages/conversations/:conversationId/read
```

### Get Unread Count
```http
GET /api/messages/unread-count
```

---

## ⚖️ Dispute Endpoints

### Create Dispute
```http
POST /api/disputes
```
**Body:**
```json
{
  "taskId": "task-id",
  "reason": "Work not delivered",
  "description": "The developer did not deliver the agreed work..."
}
```

### Get All Disputes (Admin only)
```http
GET /api/disputes
```
**Query params:** `?status=OPEN`

### Get User's Disputes
```http
GET /api/disputes/my-disputes
```

### Resolve Dispute (Admin only)
```http
PATCH /api/disputes/:disputeId/resolve
```
**Body:**
```json
{
  "decision": "FAVOR_CLIENT", // or FAVOR_DEVELOPER, PARTIAL_REFUND
  "refundAmount": 500,
  "notes": "After reviewing evidence..."
}
```

### Add Evidence
```http
POST /api/disputes/:disputeId/evidence
```
**Body:**
```json
{
  "fileName": "screenshot.png",
  "fileUrl": "https://...",
  "fileType": "image/png"
}
```

---

## 🤖 AI Endpoints

### Check AI Status
```http
GET /api/ai/status
```

### Generate Proposal (Developer only)
```http
POST /api/ai/generate-proposal
```
**Body:**
```json
{
  "taskId": "task-id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "proposalText": "I am excited to work on this project..."
  }
}
```

### Get Recommended Tasks (Developer only)
```http
GET /api/ai/recommend-tasks?limit=10
```

### Improve Task Description (Client only)
```http
POST /api/ai/improve-description
```
**Body:**
```json
{
  "title": "Need website",
  "description": "Make a website for me",
  "techSkills": ["React"]
}
```

### Suggest Bid Amount (Developer only)
```http
POST /api/ai/suggest-bid
```
**Body:**
```json
{
  "taskId": "task-id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "suggestedBid": 850,
    "reasoning": "Based on the project scope and your experience..."
  }
}
```

### Summarize Dispute (Admin only)
```http
GET /api/ai/summarize-dispute/:disputeId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "clientPosition": "...",
    "developerPosition": "...",
    "coreIssue": "...",
    "resolutionOptions": ["...", "..."],
    "recommendation": "FAVOR_DEVELOPER",
    "reasoning": "..."
  }
}
```

---

## 👨‍💼 Admin Endpoints

### Get Dashboard Analytics
```http
GET /api/admin/analytics
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userStats": {
      "total": 100,
      "clients": 40,
      "developers": 58,
      "admins": 2,
      "newLast30Days": 15
    },
    "taskStats": {
      "total": 250,
      "open": 50,
      "inProgress": 30,
      "completed": 150
    },
    "financialStats": {
      "totalCommission": 5000,
      "totalWalletBalance": 50000,
      "totalEscrow": 10000
    }
  }
}
```

### Get User Statistics
```http
GET /api/admin/stats/users
```

### Get Task Statistics
```http
GET /api/admin/stats/tasks
```

### Get Financial Statistics
```http
GET /api/admin/stats/financial
```

### Get Revenue Trends
```http
GET /api/admin/stats/revenue-trends
```

### Get Top Performers
```http
GET /api/admin/stats/top-performers
```

**Response:**
```json
{
  "success": true,
  "data": {
    "topDevelopers": [
      {
        "_id": { "name": "Developer 1", "email": "..." },
        "completedTasks": 25,
        "totalEarnings": 15000
      }
    ],
    "topClients": [
      {
        "_id": { "name": "Client 1", "email": "..." },
        "tasksPosted": 30,
        "totalSpent": 20000
      }
    ]
  }
}
```

---

## ⭐ Review Endpoints

### Create Review (Client only)
```http
POST /api/reviews
```
**Body:**
```json
{
  "taskId": "task-id",
  "developerId": "developer-id",
  "rating": 5,
  "comment": "Excellent work! Delivered on time."
}
```

### Get Developer Reviews
```http
GET /api/reviews/developer/:developerId
```

### Get Developer Average Rating
```http
GET /api/reviews/developer/:developerId/rating
```

---

## 🛠️ Utility Endpoints

### Get Categories
```http
GET /api/categories
```

**Response:**
```json
{
  "success": true,
  "data": [
    "Web Development",
    "Mobile Development",
    "UI/UX Design",
    "Data Science",
    "Machine Learning",
    "DevOps",
    "Blockchain",
    "Game Development"
  ]
}
```

### Get Skills
```http
GET /api/skills
```

---

## 🌐 Socket.io Events

### Connection
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

### Client → Server Events

**Join Conversation**
```javascript
socket.emit('join_conversation', conversationId);
```

**Send Message**
```javascript
socket.emit('send_message', {
  conversationId: 'conv-id',
  content: 'Hello!',
  messageType: 'TEXT'
});
```

**Typing Indicators**
```javascript
socket.emit('typing_start', conversationId);
socket.emit('typing_stop', conversationId);
```

**Mark as Read**
```javascript
socket.emit('mark_as_read', conversationId);
```

### Server → Client Events

**New Message**
```javascript
socket.on('new_message', ({ conversationId, message }) => {
  console.log('New message:', message);
});
```

**User Typing**
```javascript
socket.on('user_typing', ({ conversationId, userId, isTyping }) => {
  console.log(`User ${userId} is typing:`, isTyping);
});
```

**User Online/Offline**
```javascript
socket.on('user_online', ({ userId }) => {
  console.log(`User ${userId} is online`);
});

socket.on('user_offline', ({ userId }) => {
  console.log(`User ${userId} is offline`);
});
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error
- `503` - Service Unavailable (e.g., AI not configured)

---

## Rate Limiting

Currently not implemented. Consider adding rate limiting in production.

---

## Pagination

Some endpoints support pagination:
```
GET /api/tasks?limit=10&skip=20
```

---

**For more details, see the [README.md](README.md) and [SETUP_GUIDE.md](SETUP_GUIDE.md)**
