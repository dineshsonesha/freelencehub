# Freelance Portal - Frontend

React-based frontend for the Freelance Portal platform with task bidding, escrow payments, and project marketplace.

## Features

- **Authentication**: Login/Signup with JWT tokens
- **Role-Based Access**: Separate dashboards for Clients and Developers
- **Task Management**: Post jobs, receive proposals, manage tasks
- **Escrow System**: Secure payment holding and release
- **Marketplace**: Buy/sell complete projects
- **Wallet Management**: Track balances, transactions, add funds
- **Dark Mode**: Full dark mode support with TailwindCSS

## Tech Stack

- **React 18** - UI library
- **React Router** - Client-side routing
- **React Hook Form** - Form validation
- **SweetAlert2** - Toast notifications
- **TailwindCSS** - Styling framework
- **Vite** - Build tool

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API service files
│   │   ├── auth.api.js
│   │   ├── task.api.js
│   │   ├── proposal.api.js
│   │   ├── project.api.js
│   │   ├── wallet.api.js
│   │   └── review.api.js
│   ├── context/          # React contexts
│   │   └── AuthContext.jsx
│   ├── pages/            # Page components
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── developer/
│   │   │   ├── DeveloperProfile.jsx
│   │   │   ├── FindJobs.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   └── PostProject.jsx
│   │   ├── client/
│   │   │   ├── ClientProfile.jsx
│   │   │   ├── PostJob.jsx
│   │   │   ├── MyJobs.jsx
│   │   │   └── Proposals.jsx
│   │   ├── marketplace/
│   │   │   ├── Projects.jsx
│   │   │   └── ProjectDetails.jsx
│   │   └── Wallet.jsx
│   ├── utils/            # Utility components
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx           # Main app with routing
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .env.example
```

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables** in `.env`:
   ```
   VITE_API_URL=http://localhost:5000/api
   ```

## Running the Application

**Development mode**:
```bash
npm run dev
```

The app will run on http://localhost:3000

**Build for production**:
```bash
npm run build
```

**Preview production build**:
```bash
npm run preview
```

## Usage

### For Clients

1. **Sign up** as CLIENT
2. **Post a job** with budget, duration, tech skills
3. **Review proposals** from developers
4. **Accept a proposal** and hold escrow payment
5. **Release payment** when work is completed

### For Developers

1. **Sign up** as DEVELOPER
2. **Browse jobs** and filter by status
3. **Submit proposals** with bid amount and cover letter
4. **Post projects** to the marketplace
5. **Receive payments** when tasks are completed

## API Integration

All API calls are centralized in `src/api/*.api.js` files:

- **Authentication**: Login, signup, token management
- **Tasks**: Create, update, delete, filter tasks
- **Proposals**: Submit, accept, reject proposals
- **Projects**: Create, browse, purchase marketplace projects
- **Wallet**: View balance, add funds, manage escrow
- **Reviews**: Submit and view reviews

## Form Validation

All forms use **react-hook-form** with validation rules:

- Required fields marked with `*`
- Email format validation
- Password strength requirements
- Number range validation
- Custom validation messages

## Notifications

Uses **SweetAlert2** for:

- Success toasts (top-right, auto-dismiss)
- Error alerts (center, dismissible)
- Confirmation dialogs (accept/reject actions)

## Styling

- **TailwindCSS** utility classes
- **Dark mode** support with `dark:` classes
- **Responsive design** with mobile-first approach
- **Hover effects** and transitions
- **Custom color scheme**: Blue primary, Green success, Red danger

## Protected Routes

Routes are protected by:

- **Authentication check**: Must be logged in
- **Role-based access**: CLIENT or DEVELOPER roles
- **Auto-redirect**: Redirects to login if unauthorized

## Environment Variables

- `VITE_API_URL`: Backend API base URL

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code style
2. Use controlled inputs with react-hook-form
3. Never use inline API URLs (use env)
4. Use SweetAlert2 for all notifications
5. Follow TailwindCSS conventions
6. Ensure dark mode compatibility

## License

MIT
