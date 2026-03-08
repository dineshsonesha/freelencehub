# 🚀 Freelancer Portal - Complete Setup Guide

This guide will walk you through setting up the Freelancer Portal on your local machine or server.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [MongoDB Setup](#mongodb-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running the Application](#running-the-application)
6. [Testing the Features](#testing-the-features)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** (comes with Node.js)
- **MongoDB** (local or cloud)
  - Local: [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
  - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier available)
- **Git** - [Download](https://git-scm.com/)

**Optional:**
- **OpenAI API Key** - For AI features ([Get API Key](https://platform.openai.com/api-keys))

---

## MongoDB Setup

### Option 1: Local MongoDB

1. **Install MongoDB** on your machine
2. **Start MongoDB service:**
   ```powershell
   # Windows (Run as Administrator)
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```
3. **Verify it's running:**
   ```powershell
   mongosh
   # You should see MongoDB shell if it's running
   ```

### Option 2: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (Free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/`)
6. Save this for the `.env` file

---

## Backend Setup

### Step 1: Navigate to Server Folder
```powershell
cd server
```

### Step 2: Install Dependencies
```powershell
npm install
```

This will install:
- express
- mongoose
- bcryptjs
- jsonwebtoken
- cors
- dotenv
- socket.io
- openai

### Step 3: Create Environment File

Create a `.env` file in the `server/` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/freelancer_portal

# JWT Configuration
JWT_SECRET=my-super-secret-jwt-key-12345
JWT_EXPIRE=30d

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173

# OpenAI API (Optional)
OPENAI_API_KEY=sk-your-api-key-here
```

**Important:**
- Replace `MONGODB_URI` with your MongoDB connection string
- Change `JWT_SECRET` to a random secure string
- Add `OPENAI_API_KEY` only if you want AI features

### Step 4: Seed the Database (Recommended)

```powershell
npm run seed
```

This creates:
- ✅ 1 Admin user
- ✅ 5 Client users
- ✅ 8 Developer users
- ✅ 10 Sample tasks
- ✅ 8 Marketplace projects
- ✅ Wallets with initial balances

You'll see login credentials printed in the console.

### Step 5: Start Backend Server

```powershell
# Development mode (auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
🚀 Server running on port 5000
📍 Environment: development
🌐 API URL: http://localhost:5000
💬 Socket.io enabled for real-time messaging
```

---

## Frontend Setup

Open a **new terminal** window.

### Step 1: Navigate to Client Folder
```powershell
cd client
```

### Step 2: Install Dependencies
```powershell
npm install
```

This will install:
- react, react-dom
- react-router-dom
- axios
- socket.io-client
- tailwindcss
- shadcn/ui components
- and more...

### Step 3: Create Environment File

Create a `.env` file in the `client/` directory:

```env
VITE_API_URL=http://localhost:5000
```

### Step 4: Start Frontend Development Server

```powershell
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## Running the Application

You should now have **TWO terminal windows** running:

**Terminal 1 - Backend:**
```powershell
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm run dev
```

### Access the Application

Open your browser and go to:
```
http://localhost:5173
```

---

## Testing the Features

### 1. **Login as Different Users**

After seeding, you can login as:

| Role | Email | Password | Features |
|------|-------|----------|----------|
| **Admin** | admin@freelancerportal.com | admin123 | Full analytics, user management, disputes |
| **Client** | client1@example.com | client123 | Post tasks, accept proposals, payments |
| **Developer** | dev1@example.com | dev123 | Browse tasks, submit proposals, chat |

### 2. **Test Task Flow**

1. **Login as Client** (client1@example.com / client123)
2. Navigate to "Post Task" or "My Projects"
3. Create a new task
4. **Login as Developer** (dev1@example.com / dev123)
5. Browse tasks in "Find Work"
6. Submit a proposal
7. **Back to Client** - Accept the proposal
8. Task status changes to IN_PROGRESS

### 3. **Test Real-Time Chat**

1. **Login as Client** (client1@example.com)
2. Open Messages
3. Start conversation with a developer
4. **In another browser/incognito** - Login as Developer (dev1@example.com)
5. Both should see real-time messages

### 4. **Test AI Features** (if API key configured)

1. **Login as Developer**
2. Find a task
3. Click "Generate Proposal with AI"
4. AI will generate a professional proposal
5. Click "Get AI Bid Suggestion"

### 5. **Test Admin Dashboard**

1. **Login as Admin** (admin@freelancerportal.com / admin123)
2. View comprehensive analytics:
   - User statistics
   - Task breakdown
   - Financial metrics
   - Revenue trends
   - Top performers

### 6. **Test Dispute System**

1. **Login as Client or Developer** with an active task
2. Raise a dispute
3. **Login as Admin**
4. View disputes
5. Use AI to analyze dispute (if API key configured)
6. Resolve the dispute

---

## Troubleshooting

### Issue: "MongoDB connection failed"

**Solution:**
1. Make sure MongoDB is running:
   ```powershell
   # Check if MongoDB is running
   mongosh
   ```
2. Verify `MONGODB_URI` in `.env` is correct
3. If using Atlas, check if your IP is whitelisted

### Issue: "Port already in use"

**Solution:**
1. Kill the process using the port:
   ```powershell
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -ti:5000 | xargs kill -9
   ```
2. Or change the port in `.env`

### Issue: "Socket.io not connecting"

**Solution:**
1. Check if backend is running
2. Verify `VITE_API_URL` in client `.env` matches backend URL
3. Check browser console for errors
4. Ensure CORS is properly configured

### Issue: "AI features not working"

**Solution:**
1. Check if `OPENAI_API_KEY` is set in server `.env`
2. Verify API key is valid at [OpenAI Platform](https://platform.openai.com/)
3. Check backend logs for errors
4. AI features will fallback to basic algorithms if not configured

### Issue: "Cannot find module"

**Solution:**
```powershell
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Seed script fails"

**Solution:**
1. Ensure MongoDB is running
2. Drop the existing database:
   ```powershell
   mongosh
   > use freelancer_portal
   > db.dropDatabase()
   > exit
   ```
3. Run seed again: `npm run seed`

### Issue: "React components not rendering"

**Solution:**
1. Clear browser cache
2. Check browser console for errors
3. Restart Vite dev server:
   ```powershell
   # Stop with Ctrl+C
   npm run dev
   ```

---

## Additional Commands

### Backend

```powershell
# Start in development mode
npm run dev

# Start in production mode
npm start

# Seed database
npm run seed
```

### Frontend

```powershell
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Next Steps

1. **Customize the application** to fit your needs
2. **Add payment integration** (Stripe, PayPal)
3. **Deploy to production**:
   - Backend: Heroku, AWS, DigitalOcean
   - Frontend: Vercel, Netlify
   - Database: MongoDB Atlas
4. **Configure email notifications**
5. **Add file upload** for attachments

---

## Support

If you encounter any issues:

1. Check the [README.md](README.md) for API documentation
2. Review [docs/entity-mapping.md](docs/entity-mapping.md) for database schema
3. Check backend logs in the terminal
4. Check browser console for frontend errors

---

## Security Checklist Before Production

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Add input validation and sanitization
- [ ] Configure MongoDB authentication
- [ ] Set up proper CORS origins
- [ ] Add logging and monitoring
- [ ] Implement backup strategy

---

**Happy Coding! 🎉**

Need help? The code is well-documented with comments throughout!
