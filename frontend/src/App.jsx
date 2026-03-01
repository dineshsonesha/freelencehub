import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './utils/ProtectedRoute';

// Auth
import AuthPage   from './pages/auth/AuthPage';
import AdminLogin from './pages/auth/AdminLogin';
import CompleteProfile from './pages/auth/CompleteProfile';
import VerifyEmailPending from './pages/auth/VerifyEmailPending';
import VerifyEmail from './pages/auth/VerifyEmail';

// Layouts
import ClientLayout    from './layouts/ClientLayout';
import DeveloperLayout from './layouts/DeveloperLayout';
import AdminLayout     from './layouts/AdminLayout';
import RoleBasedLayout from './layouts/RoleBasedLayout';

// Client pages
import ClientDashboard from './pages/client/Dashboard';
import PostJob         from './pages/client/PostJob';
import MyJobs          from './pages/client/MyJobs';
import ClientProposals from './pages/client/Proposals';
import AllProposals    from './pages/client/AllProposals';
import ClientMessages  from './pages/client/Messages';
import ClientProfile   from './pages/client/ClientProfile';
import ClientSettings  from './pages/client/Settings';
import ClientMyPurchases from './pages/client/MyPurchases';

// Developer pages
import DeveloperDashboard from './pages/developer/Dashboard';
import FindJobs           from './pages/developer/FindJobs';
import JobDetails         from './pages/developer/JobDetails';
import MyProposals        from './pages/developer/MyProposals';
import ActiveProjects     from './pages/developer/ActiveProjects';
import PostProject        from './pages/developer/PostProject';
import DeveloperProfile   from './pages/developer/DeveloperProfile';
import DevMessages        from './pages/developer/Messages';
import DevSettings        from './pages/developer/Settings';
import DevStats           from './pages/developer/Stats';
import DevMyPurchases     from './pages/developer/MyPurchases';

// Admin pages
import AdminDashboard    from './pages/admin/Dashboard';
import ManageUsers      from './pages/admin/ManageUsers';
import MonitorTasks     from './pages/admin/MonitorTasks';
import MonitorProjects  from './pages/admin/MonitorProjects';
import MonitorPurchases from './pages/admin/MonitorPurchases';
import Commissions      from './pages/admin/Commissions';
import AdminMessages    from './pages/admin/Messages';
import AdminSettings    from './pages/admin/Settings';
import AdminStats       from './pages/admin/Stats';
import DisputeSummary   from './pages/admin/DisputeSummary';

// AI pages
import AITools       from './pages/developer/AITools';
import AIAssistant   from './pages/client/AIAssistant';

// Marketplace
import Projects       from './pages/marketplace/Projects';
import ProjectDetails from './pages/marketplace/ProjectDetails';

// Messaging
import TaskMessaging from './pages/TaskMessaging';

// Shared
import NotFound from './pages/NotFound';
import PublicDeveloperProfile from './pages/developer/PublicDeveloperProfile';

// Wallets
import ClientWallet from './pages/client/Wallet';
import DeveloperWallet from './pages/developer/Wallet';

// Client purchases (marketplace orders)
import PurchaseDetail from './pages/client/PurchaseDetail';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/auth"        element={<AuthPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          {/* Email verification (public — token from email link) */}
          <Route path="/verify-email" element={<VerifyEmail />} />
          {/* Email verification pending (auth required) */}
          <Route
            path="/verify-email-pending"
            element={
              <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
                <VerifyEmailPending />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complete-profile"
            element={
              <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
                <CompleteProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard/client" element={<Navigate to="/client" replace />} />
          <Route path="/dashboard/freelancer" element={<Navigate to="/developer" replace />} />
          <Route path="/dashboard/admin" element={<Navigate to="/admin" replace />} />
          <Route path="/"            element={<Navigate to="/auth" replace />} />

          {/* ── Client ──────────────────────────────────────────────────── */}
          <Route
            path="/client"
            element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <ClientLayout />
              </ProtectedRoute>
            }
          >
            <Route index                    element={<ClientDashboard />} />
            <Route path="post-job"          element={<PostJob />} />
            <Route path="my-jobs"           element={<MyJobs />} />
            <Route path="proposals"         element={<AllProposals />} />
            <Route path="projects"          element={<Navigate to="/client/my-jobs" replace />} />
            <Route path="payments"          element={<Navigate to="/client/wallet" replace />} />
            <Route path="proposals/:taskId" element={<ClientProposals />} />
            <Route path="purchases"         element={<ClientMyPurchases />} />
            <Route path="purchases/:purchaseId" element={<PurchaseDetail />} />
            <Route path="wallet"            element={<ClientWallet />} />
            <Route path="messages"          element={<ClientMessages />} />
            <Route path="messages/task/:taskId" element={<TaskMessaging />} />
            <Route path="profile"           element={<ClientProfile />} />
            <Route path="settings"          element={<ClientSettings />} />
            <Route path="ai-assistant"      element={<AIAssistant />} />
          </Route>

          {/* ── Developer ───────────────────────────────────────────────── */}
          <Route
            path="/developer"
            element={
              <ProtectedRoute allowedRoles={['DEVELOPER']}>
                <DeveloperLayout />
              </ProtectedRoute>
            }
          >
            <Route index                    element={<DeveloperDashboard />} />
            <Route path="find-work"         element={<FindJobs />} />
            <Route path="job/:taskId"       element={<JobDetails />} />
            <Route path="proposals"         element={<MyProposals />} />
            <Route path="projects"          element={<ActiveProjects />} />
            <Route path="post-project"      element={<PostProject />} />
            <Route path="profile"           element={<DeveloperProfile />} />
            <Route path="wallet"            element={<DeveloperWallet />} />
            <Route path="messages"          element={<DevMessages />} />
            <Route path="messages/task/:taskId" element={<TaskMessaging />} />
            <Route path="purchases"         element={<DevMyPurchases />} />
            <Route path="purchases/:purchaseId" element={<PurchaseDetail />} />
            <Route path="settings"          element={<DevSettings />} />
            <Route path="stats"             element={<DevStats />} />
            <Route path="ai-tools"          element={<AITools />} />
          </Route>

          {/* ── Admin ───────────────────────────────────────────────────── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index               element={<AdminDashboard />} />
            <Route path="users"        element={<ManageUsers />} />
            <Route path="tasks"        element={<MonitorTasks />} />
            <Route path="projects"     element={<MonitorProjects />} />
            <Route path="purchases"    element={<MonitorPurchases />} />
            <Route path="commissions"  element={<Commissions />} />
            <Route path="messages"     element={<AdminMessages />} />
            <Route path="messages/task/:taskId" element={<TaskMessaging />} />
            <Route path="settings"     element={<AdminSettings />} />
            <Route path="stats"        element={<AdminStats />} />
            <Route path="dispute"      element={<DisputeSummary />} />
            <Route path="disputes"     element={<DisputeSummary />} />
          </Route>

          {/* ── Marketplace (client & developer) ────────────────────────── */}
          <Route
            path="/marketplace"
            element={
              <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
                <RoleBasedLayout />
              </ProtectedRoute>
            }
          >
            <Route index                     element={<Projects />} />
            <Route path="project/:projectId" element={<ProjectDetails />} />
          </Route>

          {/* ── Public Profiles ─────────────────────────────────────────── */}
          <Route
            path="/developer/:id"
            element={
              <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER', 'ADMIN']}>
                <RoleBasedLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<PublicDeveloperProfile />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
