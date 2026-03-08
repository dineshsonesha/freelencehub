# Freelancer Portal - Quick Start Commands

## Fresh Installation

### Step 1: Install all dependencies
```powershell
# Run the automated setup script
.\setup.ps1

# OR manually:
cd server
npm install
cd ../client
npm install
cd ..
```

### Step 2: Configure environment variables

**Backend** (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/freelancer-portal
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here-optional
PLATFORM_COMMISSION_RATE=0.1
```

**Frontend** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000
```

### Step 3: Start MongoDB (if using local MongoDB)
```bash
mongod
```

### Step 4: Run the application

**Option A: Run both in separate terminals**

Terminal 1 (Backend):
```bash
cd server
npm start
```

Terminal 2 (Frontend):
```bash
cd client
npm run dev
```

**Option B: Run using PowerShell script (coming soon)**

### Step 5: Access the application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Quick Commands Reference

### Frontend (client/)
```bash
npm run dev      # Start development server (port 3000)
npm run build    # Build for production
npm run preview  # Preview production build
```

### Backend (server/)
```bash
npm start        # Start server (port 5000)
npm run dev      # Start with nodemon (if configured)
```

## Creating Demo Users

### Register via UI
1. Go to http://localhost:3000
2. Click "Register" tab
3. Fill in details and select role (client/developer)
4. Login with credentials

### Demo Credentials (if seeded)
**Client:**
- Email: client@demo.com
- Password: password123

**Developer:**
- Email: dev@demo.com
- Password: password123

**Admin:**
- Email: admin@demo.com
- Password: password123

## Troubleshooting

### Port already in use
```powershell
# Kill process on port 3000 (frontend)
npx kill-port 3000

# Kill process on port 5000 (backend)
npx kill-port 5000
```

### Cannot connect to MongoDB
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB service
mongod
```

### Module not found errors
```bash
# Clean install frontend
cd client
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install

# Clean install backend
cd ../server
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### API connection errors
- Ensure backend is running on port 5000
- Check `client/.env` has `VITE_API_URL=http://localhost:5000`
- Check network tab in browser dev tools for errors

### Build errors
```bash
# Frontend
cd client
npm run build

# Check for TypeScript/ESLint errors
npm run lint
```

## Project URLs

- Frontend Dev: http://localhost:3000
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api

## Common Workflows

### Creating a new page
1. Create file in `client/src/pages/[role]/`
2. Add route in `client/src/App.jsx`
3. Add navigation link in respective layout

### Adding new API endpoint
1. Create route in `server/routes/`
2. Add controller in `server/controllers/`
3. Add service in `server/services/`
4. Import and export in `client/src/services/api.js`

### Testing real-time features
1. Open app in two browser windows
2. Login as different users
3. Test messaging, notifications

## Production Deployment

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy dist/ folder
```

### Backend (Heroku/Render/Railway)
```bash
cd server
# Set environment variables on hosting platform
# Deploy main branch
```

## Developer Tools

### Recommended VS Code Extensions
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- MongoDB for VS Code

### Browser Extensions
- React Developer Tools
- Redux DevTools (if added)
- JSON Viewer

---

Need help? Check the detailed README files in `/client` and `/server` folders.
