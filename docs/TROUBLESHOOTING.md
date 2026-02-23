# 🔧 Troubleshooting Guide

Common issues and solutions for the Freelance + Marketplace Platform.

---

## 🐛 Backend Issues

### Issue: Server won't start

**Error**: `Error: Cannot find module 'express'`

**Solution**:
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

### Issue: MongoDB connection failed

**Error**: `MongoServerError: bad auth : Authentication failed.`

**Solution**:
1. Check `.env` file exists in backend folder
2. Verify MONGODB_URI format:
   ```env
   MONGODB_URI=mongodb://localhost:27017/freelance-portal
   # OR for Atlas:
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
   ```
3. Ensure MongoDB is running:
   ```bash
   # Windows
   mongod

   # Linux/Mac
   sudo systemctl start mongod
   ```
4. For Atlas: Check IP whitelist in Network Access

---

### Issue: JWT errors

**Error**: `Error: secretOrPrivateKey must have a value`

**Solution**:
Add JWT_SECRET to `.env`:
```env
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
```

Restart server:
```bash
npm run dev
```

---

### Issue: CORS errors in browser

**Error**: `Access to fetch at 'http://localhost:5000/api/...' has been blocked by CORS policy`

**Solution**:
1. Check `server.js` has CORS enabled:
   ```javascript
   const cors = require('cors');
   app.use(cors());
   ```

2. For production, configure specific origin:
   ```javascript
   app.use(cors({
     origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
   }));
   ```

3. Add to `.env`:
   ```env
   CORS_ORIGIN=http://localhost:5173
   ```

---

## 🎨 Frontend Issues

### Issue: Blank white screen

**Error**: Nothing shows in browser

**Solution**:
1. Check console for errors (F12)
2. Verify VITE_API_URL in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Ensure backend is running
4. Clear browser cache and reload

---

### Issue: "Cannot read property 'map' of undefined"

**Error**: Frontend crashes when loading data

**Solution**:
Add null checks in components:
```javascript
// Before
{tasks.map(task => ...)}

// After
{tasks && tasks.length > 0 ? (
  tasks.map(task => ...)
) : (
  <p>No tasks found</p>
)}
```

---

### Issue: Login/Register not working

**Error**: "Network Error" or "Failed to fetch"

**Solution**:
1. Verify backend is running on port 5000
2. Check VITE_API_URL in frontend `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Restart frontend dev server:
   ```bash
   npm run dev
   ```
4. Check backend console for errors

---

### Issue: Token expired

**Error**: "Token is not valid" after some time

**Solution**:
This is normal - tokens expire after 30 days. User needs to login again.

To change expiration time:
```javascript
// backend/src/services/userService.js
generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d' // Change to 7 days, 1h, etc.
  });
}
```

---

## 💰 Payment/Wallet Issues

### Issue: Insufficient wallet balance

**Error**: "Insufficient wallet balance" when holding escrow

**Solution**:
1. Add funds first:
   ```bash
   POST /api/wallet/add-funds
   {
     "amount": 100000
   }
   ```

2. Verify wallet balance:
   ```bash
   GET /api/wallet
   ```

3. Ensure amount >= task budget

---

### Issue: Cannot release escrow

**Error**: "Task must be SUBMITTED to release escrow"

**Solution**:
Follow correct flow:
1. Task status must be `SUBMITTED`
2. Only CLIENT can release escrow
3. Developer must mark task as SUBMITTED first:
   ```javascript
   PUT /api/tasks/{taskId}/status
   {
     "status": "SUBMITTED"
   }
   ```

---

### Issue: Commission not calculated

**Error**: Developer receives full amount instead of 90%

**Solution**:
Check `walletService.js` release logic:
```javascript
const commission = task.budget * 0.10;
const netAmount = task.budget - commission;
```

Should automatically deduct 10%.

---

## 📝 Proposal Issues

### Issue: Cannot submit proposal

**Error**: "You have already submitted a proposal for this task"

**Solution**:
One developer can only submit one proposal per task. Either:
- Edit existing proposal (if PENDING)
- Wait for client decision
- Delete old proposal and resubmit

---

### Issue: Cannot accept proposal

**Error**: "Task is not accepting proposals"

**Solution**:
- Task must have status `OPEN`
- If task is `PAYMENT_HELD`, it already has accepted proposal
- Client must hold escrow after accepting

---

## 🔐 Authentication Issues

### Issue: Protected routes redirect to login

**Error**: Always redirected to `/login` even after login

**Solution**:
1. Check localStorage has token:
   ```javascript
   // Browser console
   localStorage.getItem('token')
   ```

2. If null, login again

3. Check AuthContext is properly wrapping App:
   ```javascript
   // App.jsx
   <AuthProvider>
     <Router>...</Router>
   </AuthProvider>
   ```

---

### Issue: Role-based access not working

**Error**: DEVELOPER can access CLIENT routes

**Solution**:
Check ProtectedRoute implementation:
```javascript
<ProtectedRoute allowedRoles={['CLIENT']}>
  <ClientOnlyPage />
</ProtectedRoute>
```

Verify `user.role` in AuthContext.

---

## 📧 Messaging Issues

### Issue: Messages not showing

**Error**: Empty message list

**Solution**:
1. Verify user is part of the task:
   - Either clientId or developerId matches logged-in user
2. Check task has messages:
   ```bash
   GET /api/messages/task/{taskId}
   ```
3. Ensure developerId is assigned to task

---

### Issue: Cannot send message

**Error**: "You are not authorized to send messages for this task"

**Solution**:
- User must be either the client OR the assigned developer
- Task must have developerId assigned
- Check receiverId is correct

---

## 🗄️ Database Issues

### Issue: Duplicate key error

**Error**: `E11000 duplicate key error collection`

**Solution**:
Trying to create duplicate entry:
- Email already exists (User)
- User already has profile (DeveloperProfile/ClientProfile)
- User already has wallet

Use different email or update existing record.

---

### Issue: Validation errors

**Error**: `ValidationError: Path 'email' is required`

**Solution**:
Ensure all required fields are provided:
```javascript
// User model requires:
{
  name: "required",
  email: "required and unique",
  phone: "required",
  password: "required, min 6 chars",
  role: "required, CLIENT/DEVELOPER/ADMIN"
}
```

---

## 🚀 Deployment Issues

### Issue: Backend works locally but not in production

**Error**: "Application failed to start"

**Solution**:
1. Check environment variables on hosting platform
2. Verify MongoDB connection string
3. Check logs for specific errors
4. Ensure all dependencies in `package.json`

---

### Issue: Frontend can't connect to backend

**Error**: 404 on API calls

**Solution**:
1. Update VITE_API_URL to production backend:
   ```env
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
2. Rebuild frontend:
   ```bash
   npm run build
   ```
3. Redeploy

---

### Issue: MongoDB Atlas connection timeout

**Error**: `MongoServerError: connection timed out`

**Solution**:
1. Go to MongoDB Atlas → Network Access
2. Add IP Address: `0.0.0.0/0` (Allow from anywhere)
3. Wait 2-3 minutes for changes to propagate
4. Retry connection

---

## 🔍 Debugging Tips

### Enable Detailed Logging

**Backend**:
```javascript
// server.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});
```

**Frontend**:
```javascript
// Any API call
console.log('Request:', url, data);
const response = await fetch(url, options);
console.log('Response:', await response.json());
```

---

### Check Request/Response

**Browser DevTools**:
1. Open DevTools (F12)
2. Network tab
3. Click on failed request
4. Check Headers, Payload, Response

---

### Test API with cURL

```bash
# Test endpoint directly
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}' \
  -v
```

---

## 📊 Performance Issues

### Issue: Slow API responses

**Solution**:
1. Add database indexes (already in models)
2. Limit query results:
   ```javascript
   Task.find().limit(20).sort({ createdAt: -1 })
   ```
3. Use pagination
4. Enable MongoDB query profiling

---

### Issue: Memory leaks

**Solution**:
1. Don't store large objects in memory
2. Close database connections properly
3. Remove event listeners
4. Use connection pooling (Mongoose default)

---

## 🆘 Still Having Issues?

### Diagnostic Checklist

- [ ] Backend server running?
- [ ] Frontend dev server running?
- [ ] MongoDB running/connected?
- [ ] `.env` files configured?
- [ ] All dependencies installed?
- [ ] No typos in environment variables?
- [ ] Ports not blocked by firewall?
- [ ] Browser cache cleared?
- [ ] Latest code from repository?

### Get Help

1. **Check logs**:
   - Backend: Terminal where `npm run dev` is running
   - Frontend: Browser console (F12)
   - Database: MongoDB logs

2. **Common error patterns**:
   - `Cannot find module` → Run `npm install`
   - `Connection refused` → Service not running
   - `401 Unauthorized` → Token issue
   - `403 Forbidden` → Permission issue
   - `404 Not Found` → Route doesn't exist
   - `500 Internal Server Error` → Check backend logs

3. **Test systematically**:
   - Start with backend health check: `GET /`
   - Test auth: Register → Login
   - Test protected routes
   - Test business logic

---

## 🎯 Prevention Tips

### Best Practices

1. **Always validate inputs**
2. **Check authentication state**
3. **Handle errors gracefully**
4. **Log important operations**
5. **Test before deploying**
6. **Keep dependencies updated**
7. **Use environment variables**
8. **Never commit secrets**

---

## 📝 Error Code Reference

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate entry |
| 500 | Server Error | Backend logic error |

---

## ✅ Quick Fixes

### Reset Everything
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install
# Recreate .env from .env.example
npm run dev

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
# Recreate .env
npm run dev
```

### Clear Browser Data
1. Open DevTools (F12)
2. Application tab
3. Clear storage
4. Reload page

### Reset Database
```bash
# Connect to MongoDB
mongosh

# Drop database
use freelance-portal
db.dropDatabase()

# Restart backend (will recreate collections)
```

---

**Still stuck? Review the [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed implementation details.**
