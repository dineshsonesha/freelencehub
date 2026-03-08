# 🚀 Production Deployment Guide

Complete guide for deploying the Freelancer Portal to production.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Database Setup (MongoDB Atlas)](#database-setup-mongodb-atlas)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Environment Variables](#environment-variables)
6. [Post-Deployment](#post-deployment)

---

## Pre-Deployment Checklist

Before deploying, ensure:

- [ ] All features tested locally
- [ ] Environment variables documented
- [ ] Security measures implemented
- [ ] Database indexed properly
- [ ] Error handling in place
- [ ] Logging configured
- [ ] CORS origins set correctly
- [ ] SSL/HTTPS ready
- [ ] API rate limiting (recommended)
- [ ] Backup strategy planned

---

## Database Setup (MongoDB Atlas)

### 1. Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create a new project

### 2. Create Cluster

1. Click "Build a Cluster"
2. Choose **FREE** tier (M0 Sandbox)
3. Select cloud provider and region (closest to your users)
4. Name your cluster
5. Click "Create Cluster"

### 3. Configure Network Access

1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for now)
   - **Note:** In production, restrict to specific IPs
4. Confirm

### 4. Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Choose authentication method: Password
4. Set username and **strong** password
5. Set privileges to "Read and write to any database"
6. Add User

### 5. Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string:
   ```
   mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password
5. Add database name: `/freelancer_portal`

Example:
```
mongodb+srv://admin:MyPassword123@cluster0.xxxxx.mongodb.net/freelancer_portal?retryWrites=true&w=majority
```

---

## Backend Deployment

### Option 1: Heroku

#### Setup

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   cd server
   heroku create your-app-name-backend
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI="your-mongodb-atlas-connection-string"
   heroku config:set JWT_SECRET="your-super-secret-key"
   heroku config:set JWT_EXPIRE="30d"
   heroku config:set CLIENT_URL="https://your-frontend-url.com"
   heroku config:set OPENAI_API_KEY="your-openai-key"
   ```

5. **Add Procfile** (create in server/)
   ```
   web: node server.js
   ```

6. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

7. **Seed Database** (optional)
   ```bash
   heroku run npm run seed
   ```

8. **View Logs**
   ```bash
   heroku logs --tail
   ```

Your backend API will be at: `https://your-app-name-backend.herokuapp.com`

---

### Option 2: DigitalOcean / AWS / VPS

#### 1. Setup Server

```bash
# SSH into your server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# Install PM2 (process manager)
npm install -g pm2

# Install MongoDB (if not using Atlas)
# Or skip this if using MongoDB Atlas
```

#### 2. Deploy Code

```bash
# Clone repository
git clone your-repo-url
cd freelancer_portal/server

# Install dependencies
npm install --production

# Create .env file
nano .env
# Add your production environment variables

# Start with PM2
pm2 start server.js --name freelancer-api

# Save PM2 configuration
pm2 save
pm2 startup
```

#### 3. Setup Nginx (Reverse Proxy)

```bash
# Install Nginx
apt install -y nginx

# Configure Nginx
nano /etc/nginx/sites-available/freelancer-api
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Socket.io support
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/freelancer-api /etc/nginx/sites-enabled/

# Test configuration
nginx -t

# Restart Nginx
systemctl restart nginx
```

#### 4. Setup SSL with Let's Encrypt

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d api.yourdomain.com

# Auto-renewal (already configured)
certbot renew --dry-run
```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

#### Setup

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Navigate to Frontend**
   ```bash
   cd client
   ```

3. **Create Production Build**
   ```bash
   npm run build
   ```

4. **Deploy**
   ```bash
   vercel
   ```

5. **Set Environment Variables** in Vercel Dashboard
   - Go to your project settings
   - Add environment variable:
     - `VITE_API_URL` = `https://your-backend-url.com`

6. **Configure Build Settings** (if needed)
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

Your frontend will be at: `https://your-project.vercel.app`

#### Custom Domain

1. Go to Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

---

### Option 2: Netlify

1. **Build for Production**
   ```bash
   cd client
   npm run build
   ```

2. **Deploy via Netlify CLI**
   ```bash
   npm install -g netlify-cli
   netlify login
   netlify deploy --prod
   ```

3. **Or Deploy via Netlify Dashboard**
   - Drag and drop the `dist` folder

4. **Set Environment Variables**
   - Go to Site Settings → Build & Deploy → Environment
   - Add: `VITE_API_URL` = `https://your-backend-url.com`

---

### Option 3: AWS S3 + CloudFront

1. **Build**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket**
   - Enable static website hosting
   - Upload `dist` folder contents

3. **Create CloudFront Distribution**
   - Point to S3 bucket
   - Configure SSL certificate
   - Set up custom domain

---

## Environment Variables

### Backend (.env)

```env
# Production Settings
NODE_ENV=production
PORT=5000

# Database (MongoDB Atlas)
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/freelancer_portal?retryWrites=true&w=majority

# JWT
JWT_SECRET=your-super-secret-random-string-min-32-chars
JWT_EXPIRE=30d

# Frontend URL (for CORS)
CLIENT_URL=https://your-frontend-domain.com

# OpenAI (Optional)
OPENAI_API_KEY=sk-your-actual-openai-key
```

### Frontend (.env)

```env
VITE_API_URL=https://your-backend-api-url.com
```

---

## Post-Deployment

### 1. Seed Production Database

```bash
# If using Heroku
heroku run npm run seed

# If using VPS
ssh your-server
cd freelancer_portal/server
npm run seed
```

### 2. Test All Features

- [ ] User registration/login
- [ ] Task creation
- [ ] Proposal submission
- [ ] Real-time chat
- [ ] Wallet transactions
- [ ] AI features
- [ ] Admin dashboard
- [ ] Dispute system

### 3. Monitor Application

#### Heroku
```bash
heroku logs --tail
```

#### VPS with PM2
```bash
pm2 logs freelancer-api
pm2 monit
```

### 4. Setup Monitoring

Consider using:
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Google Analytics** - User analytics
- **Uptime Robot** - Uptime monitoring

### 5. Backup Strategy

```bash
# MongoDB backup (if using Atlas)
# Use MongoDB Atlas automated backups (available in paid tiers)

# Or manual backup
mongodump --uri="your-mongodb-uri" --out=/path/to/backup
```

### 6. Security Checklist

- [ ] HTTPS enabled (SSL certificate)
- [ ] Strong JWT_SECRET (32+ random characters)
- [ ] MongoDB authentication enabled
- [ ] CORS configured for specific origins only
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] XSS protection
- [ ] CSRF protection
- [ ] Helmet.js configured
- [ ] Environment variables secured
- [ ] No sensitive data in logs
- [ ] Regular security updates

---

## Common Issues

### Issue: CORS Errors

**Solution:** Update `CLIENT_URL` in backend `.env` to match your frontend URL exactly.

```javascript
// server/server.js
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));
```

### Issue: Socket.io Not Connecting

**Solution:** Ensure your server supports WebSocket connections.

For Nginx, add:
```nginx
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

### Issue: Environment Variables Not Working

**Solution:** 
- Frontend: Rebuild after changing .env
- Backend: Restart server after changing .env
- Check variable names (VITE_ prefix required for frontend)

---

## Scaling Considerations

As your app grows:

1. **Database Scaling**
   - Upgrade MongoDB Atlas tier
   - Add database indexes
   - Implement caching (Redis)

2. **Backend Scaling**
   - Use load balancer
   - Multiple server instances
   - Horizontal scaling

3. **File Storage**
   - Use AWS S3 for file uploads
   - CDN for static assets

4. **WebSocket Scaling**
   - Use Redis adapter for Socket.io
   - Sticky sessions in load balancer

---

## Maintenance

### Regular Tasks

- [ ] Monitor error logs
- [ ] Review analytics
- [ ] Update dependencies monthly
- [ ] Backup database weekly
- [ ] Review security alerts
- [ ] Performance monitoring
- [ ] User feedback review

### Update Process

```bash
# Backend updates
cd server
npm update
npm audit fix
git commit -am "Update dependencies"
git push

# Frontend updates
cd client
npm update
npm audit fix
npm run build
# Deploy new build
```

---

## Support

If you need help:

1. Check logs first
2. Review error messages
3. Check environment variables
4. Verify database connection
5. Test API endpoints individually

---

**Your Freelancer Portal is now live! 🎉**

Remember to:
- Keep your environment variables secure
- Monitor your application regularly
- Keep dependencies updated
- Backup your database
- Listen to user feedback
