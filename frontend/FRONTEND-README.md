# FreelancerPortal - Production-Level Frontend UI

A modern, production-ready freelancer marketplace frontend built with React, Vite, Tailwind CSS, and shadcn/ui.

## ✨ Features

### Modern UI/UX
- **Beautiful Authentication Layout** - Split-screen design with animated branding panel
- **Role-Based Dashboards** - Separate layouts for Admin, Client, and Developer
- **Collapsible Sidebars** - Desktop sidebar with mobile-responsive drawer
- **Smooth Animations** - Fade-in, slide-in, and hover animations
- **Dark Mode Ready** - Full dark mode support with Tailwind CSS
- **Responsive Design** - Mobile-first approach, works on all devices

### Component Library
- **shadcn/ui Components** - Production-ready accessible components
- **Lucide Icons** - Beautiful, consistent iconography
- **Google OAuth** - One-click authentication with Google
- **Form Validation** - React Hook Form integration
- **Toast Notifications** - User feedback with SweetAlert2

### Architecture
- **Clean Code** - Well-organized component structure
- **TypeScript Ready** - Easy migration path to TypeScript
- **Path Aliases** - `@/` imports for cleaner code
- **Optimized Build** - Vite for lightning-fast HMR and builds

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your values
# VITE_API_URL=http://localhost:5000/api
# VITE_GOOGLE_CLIENT_ID=your-google-client-id

# Start development server
npm run dev
```

The app will be available at http://localhost:3000

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   │   ├── button.jsx
│   │   │   ├── input.jsx
│   │   │   ├── label.jsx
│   │   │   ├── tabs.jsx
│   │   │   ├── checkbox.jsx
│   │   │   └── separator.jsx
│   │   ├── auth/            # Authentication components
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── AuthTabs.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   └── SignupForm.jsx
│   │   ├── admin/           # Admin components
│   │   │   └── AdminNavbar.jsx
│   │   ├── client-components/  # Client components
│   │   │   └── ClientNavbar.jsx
│   │   └── developer-components/  # Developer components
│   │       └── DeveloperNavbar.jsx
│   ├── layouts/             # Layout wrappers
│   │   ├── AdminLayout.jsx
│   │   ├── ClientLayout.jsx
│   │   └── DeveloperLayout.jsx
│   ├── pages/               # Page components
│   │   ├── auth/
│   │   ├── client/
│   │   ├── developer/
│   │   └── marketplace/
│   ├── context/             # React Context
│   │   └── AuthContext.jsx
│   ├── services/            # API services
│   │   └── api.js
│   ├── lib/                 # Utilities
│   │   └── utils.js
│   ├── utils/               # Helper functions
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── .env.example             # Environment variables template
├── tailwind.config.js       # Tailwind configuration
├── vite.config.js           # Vite configuration
└── package.json
```

## 🎨 UI Components

### Authentication
- **AuthLayout** - Beautiful split-screen auth with branding
- **AuthTabs** - Tab switcher for Login/Signup
- **LoginForm** - Email/password login with Google OAuth
- **SignupForm** - Registration with role selection (Client/Freelancer)

### Layouts
- **AdminLayout** - Admin dashboard with sidebar navigation
- **ClientLayout** - Client dashboard with project management
- **DeveloperLayout** - Developer dashboard with job listings

### Navigation
- **Collapsible Sidebar** - Expands/collapses for more space
- **Mobile Responsive** - Drawer on mobile, sidebar on desktop
- **Active Route Highlighting** - Visual feedback for current page
- **Badge Notifications** - Show counts for pending items

## 🎯 Features by Role

### Admin
- Dashboard with platform statistics
- Manage clients and developers
- Monitor all projects
- View platform revenue
- System settings

### Client
- Post job listings
- Review developer proposals
- Track project progress
- Manage payments
- View transaction history

### Developer
- Browse available jobs
- Submit proposals
- Track earnings
- Manage active projects
- Portfolio management

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized JavaScript origins: `http://localhost:3000`
6. Add authorized redirect URIs: `http://localhost:3000`
7. Copy the Client ID to your `.env` file

## 🎨 Customization

### Colors

Edit `tailwind.config.js` to customize colors:

```javascript
theme: {
  extend: {
    colors: {
      // Your custom colors
    }
  }
}
```

### Branding

Update the following files:
- `src/components/auth/AuthLayout.jsx` - Auth page branding
- Logo in navbar components

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🚀 Build for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

Build output will be in the `dist/` directory.

## 🧪 Testing

```bash
# Run tests (when configured)
npm test

# Run with coverage
npm run test:coverage
```

## 📦 Dependencies

### Core
- React 18.2.0
- React Router DOM 6.22.0
- Vite 5.1.0

### UI & Styling
- Tailwind CSS 3.4.1
- shadcn/ui (Radix UI components)
- Lucide React (icons)
- class-variance-authority
- clsx & tailwind-merge

### Forms & Auth
- React Hook Form 7.50.0
- @react-oauth/google
- SweetAlert2 11.10.0

### Utilities
- react-responsive
- react-icons

## 🔐 Security

- JWT token-based authentication
- Protected routes with role-based access
- Secure API communication
- XSS protection (React built-in)
- No sensitive data in frontend code

## 🎯 Best Practices

1. **Component Organization** - Group related components
2. **Path Aliases** - Use `@/` for clean imports
3. **Prop Validation** - Add PropTypes or TypeScript
4. **Error Boundaries** - Handle component errors gracefully
5. **Code Splitting** - Lazy load routes for better performance
6. **Accessibility** - ARIA labels, keyboard navigation
7. **SEO** - Meta tags, semantic HTML

## 📚 Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Lucide Icons](https://lucide.dev)

## 🤝 Contributing

1. Follow the existing code style
2. Use meaningful component and variable names
3. Add comments for complex logic
4. Test on multiple devices/browsers
5. Update documentation for new features

## 📄 License

MIT License - see LICENSE file for details

---

Built with ❤️ using modern web technologies
