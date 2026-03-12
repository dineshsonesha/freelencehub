import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useAppTheme } from './context/ThemeContext';
import { LayoutProvider } from './context/LayoutContext';
import ProtectedRoute from './utils/ProtectedRoute';

/**
 * Wraps auth pages so they always render in light mode.
 * Uses ThemeContext's forceLightCount so that ThemeContext itself
 * applies light-mode CSS variables — no class-toggle race condition.
 */
function ForceLight({ children }) {
  const { pushForceLight, popForceLight } = useAppTheme();
  useEffect(() => {
    pushForceLight();
    return () => popForceLight();
  }, []);
  return children;
}

function StatisticsRedirect() {
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  if (role === 'DEVELOPER') return <Navigate to="/developer/statistics" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin/statistics" replace />;
  return <Navigate to="/client/statistics" replace />;
}

// Auth
import AuthPage           from './pages/auth/AuthPage';
import AdminLogin         from './pages/auth/AdminLogin';
import CompleteProfile    from './pages/auth/CompleteProfile';
import VerifyEmailPending from './pages/auth/VerifyEmailPending';
import VerifyEmail        from './pages/auth/VerifyEmail';

// Layouts
import ClientLayout    from './layouts/ClientLayout';
import DeveloperLayout from './layouts/DeveloperLayout';
import AdminLayout     from './layouts/AdminLayout';

// Client pages
import ClientDashboard   from './pages/client/Dashboard';
import PostJob           from './pages/client/PostJob';
import UpdateJob         from './pages/client/UpdateJob';
import MyJobs            from './pages/client/MyJobs';
import JobDetail         from './pages/client/JobDetail';
import ClientProposals   from './pages/client/Proposals';
import AllProposals      from './pages/client/AllProposals';
import ClientProfile     from './pages/client/ClientProfile';
import ClientSettings    from './pages/client/Settings';
import TaskMonitor       from './pages/client/TaskMonitor';
import ClientWallet      from './pages/client/Wallet';
import MarketplaceHome   from './pages/marketplace/MarketplaceHome';
import MarketplaceProjectDetail from './pages/marketplace/MarketplaceProjectDetail';
import MyPurchases       from './pages/marketplace/MyPurchases';

// Developer pages
import DeveloperProfileView from './pages/client/DeveloperProfileView';
import ClientProfileView   from './pages/developer/ClientProfileView';
import DeveloperDashboard from './pages/developer/Dashboard';
import FindJobs           from './pages/developer/FindJobs';
import JobDetails         from './pages/developer/JobDetails';
import MyProposals        from './pages/developer/MyProposals';
import ActiveProjects     from './pages/developer/ActiveProjects';
import ProjectDetail      from './pages/developer/ProjectDetail';
import ProjectReport      from './pages/developer/ProjectReport';
import DeveloperProfile   from './pages/developer/DeveloperProfile';
import DevSettings        from './pages/developer/Settings';
import DevStats           from './pages/developer/Statistics';
import DeveloperWallet    from './pages/developer/Wallet';
import SellProject        from './pages/developer/SellProject';
import MarketplaceManage  from './pages/developer/MarketplaceManage';

// Admin pages
import AdminDashboard   from './pages/admin/Dashboard';
import ManageUsers      from './pages/admin/ManageUsers';
import MonitorTasks     from './pages/admin/MonitorTasks';
import Commissions      from './pages/admin/Commissions';
import AdminSettings    from './pages/admin/Settings';
import AdminStats       from './pages/admin/Stats';
import AdminStatistics from './pages/admin/Statistics';
import ClientStats     from './pages/client/Statistics';
import DisputeSummary   from './pages/admin/DisputeSummary';
import TaskArbitration  from './pages/admin/TaskArbitration';
import MarketplaceAdmin from './pages/admin/Marketplace';

// Landing
import Landing                 from './pages/Landing';

// Shared
import TaskMessaging           from './pages/TaskMessaging';
import NotFound                from './pages/NotFound';
import PublicDeveloperProfile  from './pages/developer/PublicDeveloperProfile';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <LayoutProvider>
          <AuthProvider>
            <Routes>
              {/* ── Public (always light mode) ──────────────── */}
              <Route path="/auth"        element={<ForceLight><AuthPage /></ForceLight>} />
              <Route path="/admin/login" element={<ForceLight><AdminLogin /></ForceLight>} />
              <Route path="/verify-email" element={<ForceLight><VerifyEmail /></ForceLight>} />
              <Route
                path="/verify-email-pending"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
                    <ForceLight><VerifyEmailPending /></ForceLight>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/complete-profile"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER']}>
                    <ForceLight><CompleteProfile /></ForceLight>
                  </ProtectedRoute>
                }
              />

              {/* Landing page */}
              <Route path="/" element={<Landing />} />
              <Route path="/dashboard/client"     element={<Navigate to="/client/dashboard"    replace />} />
              <Route path="/dashboard/freelancer" element={<Navigate to="/developer/dashboard" replace />} />
              <Route path="/dashboard/admin"      element={<Navigate to="/admin/dashboard"     replace />} />
              <Route
                path="/statistics"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT', 'DEVELOPER', 'ADMIN']}>
                    <StatisticsRedirect />
                  </ProtectedRoute>
                }
              />

              {/* ── Client ─────────────────────────────────────── */}
              <Route
                path="/client"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']}>
                    <ClientLayout />
                  </ProtectedRoute>
                }
              >
                <Route index                        element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard"             element={<ClientDashboard />} />
                <Route path="post-job"              element={<PostJob />} />
                <Route path="update-job/:taskId"     element={<UpdateJob />} />
                <Route path="my-jobs"               element={<MyJobs />} />
                <Route path="my-jobs/:taskId"      element={<JobDetail />} />
                <Route path="all-proposals"         element={<AllProposals />} />
                <Route path="proposals"             element={<AllProposals />} />
                <Route path="statistics"            element={<ClientStats />} />
                <Route path="marketplace"           element={<MarketplaceHome />} />
                <Route path="marketplace/:id"       element={<MarketplaceProjectDetail />} />
                <Route path="marketplace/purchases" element={<MyPurchases />} />
                <Route path="proposals/:taskId"     element={<ClientProposals />} />
                <Route path="wallet"                element={<ClientWallet />} />
                <Route path="messages/task/:taskId" element={<TaskMessaging />} />
                <Route path="profile"               element={<ClientProfile />} />
                <Route path="settings"              element={<ClientSettings />} />
                <Route path="tasks/:taskId/monitor"  element={<TaskMonitor />} />
                <Route path="developer/:developerId" element={<DeveloperProfileView />} />
              </Route>

              {/* ── Developer ──────────────────────────────────── */}
              <Route
                path="/developer"
                element={
                  <ProtectedRoute allowedRoles={['DEVELOPER']}>
                    <DeveloperLayout />
                  </ProtectedRoute>
                }
              >
                <Route index                          element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard"               element={<DeveloperDashboard />} />
                <Route path="find-jobs"               element={<FindJobs />} />
                <Route path="find-work"               element={<FindJobs />} />
                <Route path="find-jobs/:id"           element={<JobDetails />} />
                <Route path="job/:taskId"             element={<JobDetails />} />
                <Route path="my-proposals"            element={<MyProposals />} />
                <Route path="active-projects"                   element={<ActiveProjects />} />
                <Route path="active-projects/:taskId"         element={<ProjectDetail />} />
                <Route path="active-projects/:taskId/report"  element={<ProjectReport />} />
                <Route path="wallet"                  element={<DeveloperWallet />} />
                <Route path="marketplace"             element={<MarketplaceHome />} />
                <Route path="marketplace/:id"         element={<MarketplaceProjectDetail />} />
                <Route path="marketplace/purchases"   element={<MyPurchases />} />
                <Route path="sell-project"            element={<SellProject />} />
                <Route path="marketplace-manage"      element={<MarketplaceManage />} />
                <Route path="messages/task/:taskId"   element={<TaskMessaging />} />
                <Route path="profile"                 element={<DeveloperProfile />} />
                <Route path="settings"                element={<DevSettings />} />
                <Route path="statistics"              element={<DevStats />} />
                <Route path="status"                  element={<DevStats />} />
                <Route path="stats"                   element={<DevStats />} />
                <Route path="client-profile/:clientId" element={<ClientProfileView />} />
              </Route>

              {/* ── Admin ──────────────────────────────────────── */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index                        element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard"             element={<AdminDashboard />} />
                <Route path="commission"            element={<Commissions />} />
                <Route path="commissions"           element={<Commissions />} />
                <Route path="disputes"              element={<DisputeSummary />} />
                <Route path="dispute"               element={<DisputeSummary />} />
                <Route path="users"                 element={<ManageUsers />} />
                <Route path="tasks"                 element={<MonitorTasks />} />
                <Route path="statistics"            element={<AdminStatistics />} />
                <Route path="stats"                 element={<AdminStatistics />} />
                <Route path="marketplace"           element={<MarketplaceAdmin />} />
                <Route path="settings"              element={<AdminSettings />} />
                <Route path="messages/task/:taskId" element={<TaskMessaging />} />
                <Route path="tasks/:taskId/arbitration" element={<TaskArbitration />} />
              </Route>

              {/* ── Public developer profile ────────────────────── */}
              <Route path="/developer/:id" element={<PublicDeveloperProfile />} />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </LayoutProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
