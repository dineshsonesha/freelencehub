# API Testing Guide 🧪

Complete guide for testing all API endpoints using cURL or Postman.

## Setup

**Base URL**: `http://localhost:5000/api`

## 1️⃣ Authentication Flow

### Register a Client
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Client",
    "email": "alice@client.com",
    "phone": "1234567890",
    "password": "password123",
    "role": "CLIENT",
    "profileData": {
      "companyName": "Alice Corp",
      "location": "New York",
      "website": "https://alicecorp.com"
    }
  }'
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64abc123...",
      "name": "Alice Client",
      "email": "alice@client.com",
      "role": "CLIENT"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Register a Developer
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Developer",
    "email": "bob@dev.com",
    "phone": "9876543210",
    "password": "password123",
    "role": "DEVELOPER",
    "profileData": {
      "skills": ["React", "Node.js", "MongoDB"],
      "experience": "3 years",
      "githubId": "bobdev",
      "portfolioLink": "https://bobportfolio.com",
      "bio": "Full-stack developer specializing in MERN"
    }
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@client.com",
    "password": "password123"
  }'
```

**Save the token** for subsequent requests!

---

## 2️⃣ Profile Management

### Get Current User Profile
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Developer Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DEVELOPER_TOKEN" \
  -d '{
    "skills": ["React", "Vue", "Node.js", "Docker"],
    "experience": "4 years",
    "bio": "Senior full-stack developer"
  }'
```

### Get All Developers
```bash
curl -X GET http://localhost:5000/api/users/developers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 3️⃣ Task (Job) Workflow

### Step 1: Client Creates Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "title": "Build E-commerce React App",
    "description": "Need a full-featured e-commerce application with cart, checkout, and admin panel",
    "budget": 50000,
    "duration": "3 weeks",
    "techSkills": ["React", "Node.js", "MongoDB", "Stripe"]
  }'
```

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "64task123...",
    "title": "Build E-commerce React App",
    "status": "OPEN",
    ...
  }
}
```

### Step 2: Browse Open Tasks (Developer)
```bash
curl -X GET "http://localhost:5000/api/tasks?status=OPEN" \
  -H "Authorization: Bearer DEVELOPER_TOKEN"
```

### Step 3: Get Task Details
```bash
curl -X GET http://localhost:5000/api/tasks/64task123... \
  -H "Authorization: Bearer DEVELOPER_TOKEN"
```

### Step 4: Developer Submits Proposal
```bash
curl -X POST http://localhost:5000/api/proposals \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DEVELOPER_TOKEN" \
  -d '{
    "taskId": "64task123...",
    "bidAmount": 45000,
    "deliveryTime": "2.5 weeks",
    "message": "I have 3 years of experience building e-commerce apps. I can deliver with all features including payment integration."
  }'
```

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "64prop456...",
    "status": "PENDING",
    ...
  }
}
```

### Step 5: Client Views Proposals
```bash
curl -X GET http://localhost:5000/api/proposals/task/64task123... \
  -H "Authorization: Bearer CLIENT_TOKEN"
```

### Step 6: Client Accepts Proposal
```bash
curl -X PUT http://localhost:5000/api/proposals/64prop456.../accept \
  -H "Authorization: Bearer CLIENT_TOKEN"
```

---

## 4️⃣ Wallet & Escrow Flow

### Add Funds to Wallet
```bash
curl -X POST http://localhost:5000/api/wallet/add-funds \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "amount": 100000
  }'
```

### Check Wallet Balance
```bash
curl -X GET http://localhost:5000/api/wallet \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "data": {
    "userId": "...",
    "balance": 100000
  }
}
```

### Hold Escrow (Client)
```bash
curl -X POST http://localhost:5000/api/wallet/hold-escrow \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "taskId": "64task123..."
  }'
```

**What happens**:
- Client wallet: -50000
- Task status: `PAYMENT_HELD`
- Transaction created: `ESCROW_HOLD`

### Assign Developer to Task
```bash
curl -X PUT http://localhost:5000/api/tasks/64task123.../assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "developerId": "64dev789..."
  }'
```

**Task status**: `IN_PROGRESS`

### Developer Marks as Submitted
```bash
curl -X PUT http://localhost:5000/api/tasks/64task123.../status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DEVELOPER_TOKEN" \
  -d '{
    "status": "SUBMITTED"
  }'
```

### Release Escrow (Client)
```bash
curl -X POST http://localhost:5000/api/wallet/release-escrow \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "taskId": "64task123..."
  }'
```

**What happens**:
- Commission: 50000 × 10% = 5000
- Net to developer: 45000
- Developer wallet: +45000
- Platform commission: +5000
- Task status: `COMPLETED`
- Transactions created: `ESCROW_RELEASE`, `COMMISSION`

### Get Transaction History
```bash
curl -X GET http://localhost:5000/api/wallet/transactions \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 5️⃣ Marketplace Projects

### Developer Creates Project
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DEVELOPER_TOKEN" \
  -d '{
    "title": "E-commerce Starter Template",
    "description": "Full-featured e-commerce template with React, Node.js, and Stripe integration",
    "techStack": ["React", "Node.js", "Express", "MongoDB", "Stripe", "Tailwind"],
    "githubLink": "https://github.com/bobdev/ecommerce-template",
    "demoLink": "https://demo.ecommerce.com",
    "price": 15000,
    "category": "Web Development",
    "images": ["https://example.com/screenshot1.png"]
  }'
```

### Browse Marketplace Projects
```bash
# All projects
curl -X GET http://localhost:5000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"

# With filters
curl -X GET "http://localhost:5000/api/projects?category=Web&minPrice=5000&maxPrice=20000&techStack=React,Node.js" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Project Details
```bash
curl -X GET http://localhost:5000/api/projects/64proj123... \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Purchase Project
```bash
curl -X POST http://localhost:5000/api/wallet/purchase-project \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "projectId": "64proj123..."
  }'
```

**What happens**:
- Buyer wallet: -15000
- Commission: 1500 (10%)
- Seller wallet: +13500
- Purchase record created
- Platform commission: +1500

### Get My Purchases
```bash
curl -X GET http://localhost:5000/api/projects/my-purchases \
  -H "Authorization: Bearer CLIENT_TOKEN"
```

---

## 6️⃣ Reviews

### Create Review (after task completion)
```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CLIENT_TOKEN" \
  -d '{
    "taskId": "64task123...",
    "developerId": "64dev789...",
    "rating": 5,
    "comment": "Excellent work! Delivered on time with great quality."
  }'
```

### Get Developer Reviews
```bash
curl -X GET http://localhost:5000/api/reviews/developer/64dev789... \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Developer Rating
```bash
curl -X GET http://localhost:5000/api/reviews/developer/64dev789.../rating \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "data": {
    "averageRating": "4.8",
    "totalReviews": 15
  }
}
```

---

## 7️⃣ Messaging

### Send Message
```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "taskId": "64task123...",
    "receiverId": "64dev789...",
    "message": "Can you clarify the payment integration requirements?"
  }'
```

### Get Task Messages
```bash
curl -X GET http://localhost:5000/api/messages/task/64task123... \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get All Conversations
```bash
curl -X GET http://localhost:5000/api/messages/conversations \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "task": {
        "_id": "...",
        "title": "Build E-commerce App",
        ...
      },
      "lastMessage": {
        "message": "Can you clarify...",
        "createdAt": "2026-02-20T10:30:00Z"
      },
      "unreadCount": 2
    }
  ]
}
```

### Get Unread Message Count
```bash
curl -X GET http://localhost:5000/api/messages/unread-count \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🧪 Postman Collection

### Import this JSON into Postman:

```json
{
  "info": {
    "name": "Freelance Platform API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "clientToken",
      "value": ""
    },
    {
      "key": "developerToken",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register Client",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/users/register",
            "body": {
              "mode": "raw",
              "raw": "{...}"
            }
          }
        }
      ]
    }
  ]
}
```

---

## 📊 Complete Test Scenario

### Scenario: Client posts job → Developer completes → Payment released

```bash
# 1. Register Client
CLIENT_RESPONSE=$(curl -s -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Client","email":"client@test.com","phone":"1234567890","password":"pass123","role":"CLIENT"}')
CLIENT_TOKEN=$(echo $CLIENT_RESPONSE | jq -r '.data.token')

# 2. Register Developer
DEV_RESPONSE=$(curl -s -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Developer","email":"dev@test.com","phone":"9876543210","password":"pass123","role":"DEVELOPER","profileData":{"skills":["React"]}}')
DEV_TOKEN=$(echo $DEV_RESPONSE | jq -r '.data.token')
DEV_ID=$(echo $DEV_RESPONSE | jq -r '.data.user.id')

# 3. Client adds funds
curl -X POST http://localhost:5000/api/wallet/add-funds \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount":100000}'

# 4. Client creates task
TASK_RESPONSE=$(curl -s -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Build App","description":"Need dev","budget":50000,"duration":"2 weeks","techSkills":["React"]}')
TASK_ID=$(echo $TASK_RESPONSE | jq -r '.data._id')

# 5. Developer submits proposal
PROP_RESPONSE=$(curl -s -X POST http://localhost:5000/api/proposals \
  -H "Authorization: Bearer $DEV_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"taskId\":\"$TASK_ID\",\"bidAmount\":45000,\"deliveryTime\":\"2 weeks\",\"message\":\"I can do it\"}")
PROP_ID=$(echo $PROP_RESPONSE | jq -r '.data._id')

# 6. Client accepts proposal
curl -X PUT "http://localhost:5000/api/proposals/$PROP_ID/accept" \
  -H "Authorization: Bearer $CLIENT_TOKEN"

# 7. Client holds escrow
curl -X POST http://localhost:5000/api/wallet/hold-escrow \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"taskId\":\"$TASK_ID\"}"

# 8. Client assigns developer
curl -X PUT "http://localhost:5000/api/tasks/$TASK_ID/assign" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"developerId\":\"$DEV_ID\"}"

# 9. Developer marks as submitted
curl -X PUT "http://localhost:5000/api/tasks/$TASK_ID/status" \
  -H "Authorization: Bearer $DEV_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"SUBMITTED"}'

# 10. Client releases payment
curl -X POST http://localhost:5000/api/wallet/release-escrow \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"taskId\":\"$TASK_ID\"}"

# 11. Check developer wallet (should have 45000)
curl -X GET http://localhost:5000/api/wallet \
  -H "Authorization: Bearer $DEV_TOKEN"

# 12. Client leaves review
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"taskId\":\"$TASK_ID\",\"developerId\":\"$DEV_ID\",\"rating\":5,\"comment\":\"Great!\"}"
```

---

## ✅ Expected Results

### After Complete Flow:
- **Client Wallet**: 100000 - 50000 = 50000
- **Developer Wallet**: 45000 (90% of 50000)
- **Platform Commission**: 5000 (10% of 50000)
- **Task Status**: `COMPLETED`
- **Review Created**: ⭐⭐⭐⭐⭐

---

**Happy Testing!** 🎉
