# Freelance + Marketplace Platform 🚀

A complete full-stack freelance platform combining **Upwork-style job marketplace** with **Gumroad-style project marketplace**. Built with React, Node.js, Express, and MongoDB.

## ⚡ Quick Start

### Backend
```bash
cd backend
npm install
cp .env.example .env  # Configure your environment
npm run dev
```

### Frontend
```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev
```

## 🎯 Features

- **Freelance Jobs**: Post jobs, submit proposals, escrow payments
- **Project Marketplace**: Sell ready-made projects
- **Wallet System**: Built-in wallet with transaction history
- **Escrow Payments**: Secure payment with 10% platform commission
- **Real-time Messaging**: Task-based communication
- **Reviews & Ratings**: Build reputation
- **Role-Based Access**: CLIENT, DEVELOPER, ADMIN

## 📚 Documentation

See [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for complete documentation including:
- Database schema
- API endpoints
- Authentication flow
- Payment/escrow logic
- Frontend architecture

Additional flow reference:
- [LOGIC-FLOW-PATHS.md](./docs/LOGIC-FLOW-PATHS.md) - End-to-end role-based logic paths for freelance and marketplace modules

## 🛠️ Tech Stack

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs

**Frontend**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- React Hook Form
- SweetAlert2

## 📋 API Endpoints

### Auth
- `POST /api/users/register` - Register
- `POST /api/users/login` - Login

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task (CLIENT)
- `GET /api/tasks/:id` - Get task details

### Proposals
- `POST /api/proposals` - Submit proposal (DEVELOPER)
- `GET /api/proposals/task/:taskId` - Get proposals
- `PUT /api/proposals/:id/accept` - Accept proposal (CLIENT)

### Projects
- `GET /api/projects` - Browse marketplace
- `POST /api/projects` - List project (DEVELOPER)
- `GET /api/projects/:id` - Project details

### Wallet
- `GET /api/wallet` - Get balance
- `POST /api/wallet/hold-escrow` - Hold payment
- `POST /api/wallet/release-escrow` - Release payment
- `POST /api/wallet/purchase-project` - Buy project

### Messages
- `GET /api/messages/task/:taskId` - Get messages
- `POST /api/messages` - Send message

## 🔑 Environment Variables

**Backend (.env)**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/freelance-portal
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:5173
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:5000/api
```

## 🎨 User Roles

### CLIENT
- Post jobs
- Review proposals
- Hold escrow
- Release payments
- Buy marketplace projects
- Leave reviews

### DEVELOPER
- Browse jobs
- Submit proposals
- Complete tasks
- Receive payments
- Sell projects
- Build reputation

## 💰 Payment Flow

1. Client posts job → `OPEN`
2. Developer submits proposal → `PENDING`
3. Client accepts & holds escrow → `PAYMENT_HELD`
4. Developer works → `IN_PROGRESS`
5. Developer submits → `SUBMITTED`
6. Client releases payment (90% to dev, 10% commission) → `COMPLETED`

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── models/       # Mongoose schemas
│   │   ├── controllers/  # Request handlers
│   │   ├── services/     # Business logic
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth, error handling
│   │   └── config/       # Database config
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── components/   # Reusable components
│   │   ├── context/      # React context
│   │   ├── pages/        # Page components
│   │   └── utils/        # Helpers
│   └── index.html
└── docs/
    ├── ARCHITECTURE.md   # Complete documentation
    └── entity-mapping.md # Database schema
```

## 🚀 Deployment

### Backend
```bash
npm run build
npm start
```

### Frontend
```bash
npm run build
# Deploy dist/ folder to hosting
```

## 🔒 Security

- ✅ Password hashing (bcryptjs)
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Input validation
- ✅ MongoDB injection protection

## 📝 License

MIT

---

**Ready for Production** | Built with ❤️ using MERN Stack
