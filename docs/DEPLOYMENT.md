# 🚀 Deployment Guide

Step-by-step guide to deploy your Freelance + Marketplace Platform to production.

---

## 📋 Pre-Deployment Checklist

- [ ] Backend code tested locally
- [ ] Frontend code tested locally
- [ ] Environment variables configured
- [ ] MongoDB database ready
- [ ] Domain names purchased (optional)
- [ ] SSL certificates ready (handled by hosting)

---

## 1️⃣ Database Setup (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create new cluster (M0 Free tier for testing)

### Step 2: Configure Database
1. **Create Database User**:
   - Database Access → Add New User
   - Username: `freelance-admin`
   - Password: Generate secure password
   - Privileges: Read & Write to any database

2. **Whitelist IP Addresses**:
   - Network Access → Add IP Address
   - For development: Add your IP
   - For production: Click "Allow Access from Anywhere" (0.0.0.0/0)

3. **Get Connection String**:
   - Clusters → Connect → Connect your application
   - Copy connection string
   - Replace `<password>` with your database password
   - Format: `mongodb+srv://freelance-admin:<password>@cluster0.xxxxx.mongodb.net/freelance-portal?retryWrites=true&w=majority`

---

## 2️⃣ Backend Deployment (Render / Railway)

### Option A: Deploy to Render

#### Step 1: Prepare Code
```bash
cd backend

# Ensure package.json has start script
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

#### Step 2: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/freelance-backend.git
git push -u origin main
```

#### Step 3: Deploy on Render
1. Go to [Render](https://render.com)
2. Sign up / Log in
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: `freelance-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

6. **Environment Variables**:
   ```
   PORT=5000
   MONGODB_URI=mongodb+srv://freelance-admin:<password>@cluster0.xxxxx.mongodb.net/freelance-portal
   JWT_SECRET=your_super_secret_production_key_min_32_chars
   CORS_ORIGIN=https://your-frontend.vercel.app
   NODE_ENV=production
   ```

7. Click "Create Web Service"

#### Your backend will be live at:
`https://freelance-backend.onrender.com`

---

### Option B: Deploy to Railway

#### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
```

#### Step 2: Login & Deploy
```bash
cd backend

# Login
railway login

# Initialize project
railway init

# Add environment variables
railway variables set MONGODB_URI="mongodb+srv://..."
railway variables set JWT_SECRET="your_secret_key"
railway variables set CORS_ORIGIN="https://your-frontend.vercel.app"

# Deploy
railway up
```

Backend URL: `https://your-project.up.railway.app`

---

## 3️⃣ Frontend Deployment (Vercel / Netlify)

### Option A: Deploy to Vercel

#### Step 1: Prepare Environment
```bash
cd frontend

# Create .env.production
echo "VITE_API_URL=https://freelance-backend.onrender.com/api" > .env.production
```

#### Step 2: Build Test
```bash
npm run build
npm run preview  # Test production build locally
```

#### Step 3: Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name? freelance-frontend
# - Directory? ./
# - Build command? npm run build
# - Output directory? dist
```

#### Step 4: Set Environment Variables (Vercel Dashboard)
1. Go to project settings
2. Environment Variables
3. Add: `VITE_API_URL` = `https://freelance-backend.onrender.com/api`
4. Redeploy

Frontend URL: `https://freelance-frontend.vercel.app`

---

### Option B: Deploy to Netlify

#### Step 1: Build
```bash
cd frontend
npm run build
```

#### Step 2: Deploy
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy

# For production
netlify deploy --prod
```

#### Step 3: Configure
1. Go to Site Settings → Build & Deploy
2. Environment Variables:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
3. Trigger redeploy

---

## 4️⃣ Configure CORS

Update backend CORS settings:

```javascript
// backend/server.js
const cors = require('cors');

app.use(cors({
  origin: [
    'https://freelance-frontend.vercel.app',
    'https://your-custom-domain.com',
    'http://localhost:5173' // For local development
  ],
  credentials: true
}));
```

Redeploy backend after changes.

---

## 5️⃣ Custom Domain (Optional)

### For Frontend (Vercel)
1. Buy domain (Namecheap, GoDaddy, etc.)
2. Vercel Dashboard → Project → Settings → Domains
3. Add your domain
4. Update DNS records (Vercel will provide instructions)

### For Backend (Render/Railway)
1. Render/Railway Dashboard → Settings → Custom Domain
2. Add your domain
3. Update DNS records

---

## 6️⃣ Environment Variables Summary

### Backend (.env)
```env
# Production
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname
JWT_SECRET=your_production_secret_min_32_characters
CORS_ORIGIN=https://your-frontend-domain.com
```

### Frontend (.env.production)
```env
VITE_API_URL=https://your-backend-domain.com/api
```

---

## 7️⃣ Post-Deployment Testing

### Test Backend API
```bash
# Health check
curl https://your-backend.onrender.com/

# Register user
curl -X POST https://your-backend.onrender.com/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","phone":"1234567890","password":"pass123","role":"CLIENT"}'
```

### Test Frontend
1. Visit your frontend URL
2. Create account
3. Login
4. Post a job (if CLIENT) or browse jobs (if DEVELOPER)
5. Test wallet functionality

---

## 8️⃣ Monitoring & Maintenance

### Backend Monitoring
- **Render**: Built-in logs in dashboard
- **Railway**: Logs tab in project dashboard
- **MongoDB Atlas**: Monitor → Performance tab

### Set Up Alerts
1. MongoDB Atlas → Alerts
   - Configure alerts for high memory/CPU
   - Database connection failures
2. Backend hosting platform
   - Downtime alerts
   - Error rate monitoring

### Regular Backups
1. MongoDB Atlas → Clusters → Backup
   - Enable Cloud Backup (paid feature)
   - Or use mongodump for manual backups

---

## 9️⃣ Security Hardening

### 1. Strong JWT Secret
```bash
# Generate secure secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Environment Variables
- Never commit `.env` files
- Use hosting platform's environment variable feature
- Rotate secrets regularly

### 3. HTTPS Only
- Render/Railway/Vercel provide free SSL
- Enforce HTTPS redirects

### 4. Rate Limiting (Optional)
```bash
cd backend
npm install express-rate-limit

# Add to server.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## 🔟 Scaling Considerations

### When to Scale
- Response time > 2 seconds
- CPU usage consistently > 70%
- Memory usage > 80%

### Horizontal Scaling
1. **Database**: MongoDB Atlas auto-scaling
2. **Backend**: 
   - Render: Upgrade to paid plan with auto-scaling
   - Railway: Multiple instances
3. **Frontend**: Vercel auto-scales

### Performance Optimization
```bash
# Backend: Enable compression
npm install compression

# server.js
const compression = require('compression');
app.use(compression());
```

---

## 📊 Cost Estimates

### Free Tier (Good for testing/MVP)
- **MongoDB Atlas**: Free (512 MB)
- **Backend (Render)**: Free (with sleep after inactivity)
- **Frontend (Vercel)**: Free (100 GB bandwidth)
- **Total**: $0/month

### Production Tier
- **MongoDB Atlas**: $9/month (Shared M2)
- **Backend (Render)**: $7/month (Starter)
- **Frontend (Vercel)**: Free or $20/month (Pro)
- **Total**: ~$16-36/month

### Growth Tier
- **MongoDB Atlas**: $25/month (M10 Dedicated)
- **Backend (Render)**: $25/month (Standard)
- **Frontend (Vercel)**: $20/month (Pro)
- **Total**: ~$70/month

---

## 🐛 Common Deployment Issues

### Issue 1: "MongoServerError: Authentication failed"
**Solution**: Check MongoDB connection string
- Verify username/password
- Ensure user has correct permissions
- Check IP whitelist

### Issue 2: "CORS Error"
**Solution**: Update CORS_ORIGIN
```javascript
// Allow multiple origins
origin: process.env.CORS_ORIGIN.split(',')
```

### Issue 3: "Module not found"
**Solution**: 
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue 4: Frontend API calls fail
**Solution**: Check VITE_API_URL
- Must start with `https://` in production
- Must end with `/api` (no trailing slash)

---

## ✅ Deployment Checklist

- [ ] MongoDB Atlas database created
- [ ] Database user created with proper permissions
- [ ] Backend deployed and accessible
- [ ] Backend environment variables configured
- [ ] Frontend deployed and accessible
- [ ] Frontend environment variable configured
- [ ] CORS configured correctly
- [ ] API endpoints tested
- [ ] User registration/login tested
- [ ] Payment flow tested (with test amounts)
- [ ] SSL certificate active (HTTPS)
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up
- [ ] Error logging configured

---

## 🎉 You're Live!

Your platform is now deployed and accessible to users!

**Next Steps**:
1. Share your platform URL
2. Create demo accounts
3. Monitor logs for errors
4. Gather user feedback
5. Iterate and improve

---

## 📞 Support Resources

- **MongoDB Atlas**: https://docs.atlas.mongodb.com/
- **Render**: https://render.com/docs
- **Vercel**: https://vercel.com/docs
- **Railway**: https://docs.railway.app/

---

**Happy Deploying!** 🚀
