import React from 'react';
import { Routes, Route } from 'react-router-dom';

import ClientLayout from '../client/layout/ClientLayout';
import DeveloperLayout from '../developer/layout/DeveloperLayout';
import AdminLayout from '../admin/layout/AdminLayout';
import BlankLayout from '../layouts/BlankLayout';

// Shared pages
import NotFound from '../pages/NotFound';
import Unauthorized from '../pages/Unauthorized';
import LandingPage from '../pages/LandingPage';

// Client pages
import ClientDashboard from '../client/pages/Dashboard';
import ClientProfile from '../client/pages/ClientProfile';
import ClientMessages from '../client/pages/Messages';
import ClientMyJobs from '../client/pages/MyJobs';
import ClientAllProposals from '../client/pages/AllProposals';
import ClientPostJob from '../client/pages/PostJob';
import ClientPurchases from '../client/pages/MyPurchases';
import ClientWallet from '../client/pages/Wallet';
import ClientMarketplace from '../client/pages/Marketplace';
import ClientAIAssistant from '../client/pages/AIAssistant';
import ClientSettings from '../client/pages/Settings';

// Developer pages
import DeveloperDashboard from '../developer/pages/Dashboard';
import DeveloperProfile from '../developer/pages/DeveloperProfile';
import DeveloperMessages from '../developer/pages/Messages';
import DeveloperFindJobs from '../developer/pages/FindJobs';
import DeveloperJobDetails from '../developer/pages/JobDetails';
import DeveloperMyProposals from '../developer/pages/MyProposals';
import DeveloperActiveProjects from '../developer/pages/ActiveProjects';
import DeveloperPostProject from '../developer/pages/PostProject';
import DeveloperAITools from '../developer/pages/AITools';
import DeveloperStatus from '../developer/pages/Status';
import DeveloperWallet from '../developer/pages/Wallet';
import DeveloperMarketplace from '../developer/pages/Marketplace';
import DeveloperPurchases from '../developer/pages/MyPurchases';
import DeveloperSettings from '../developer/pages/Settings';

// Admin pages
import AdminDashboard from '../admin/pages/AdminDashboard';
import AdminCommission from '../admin/pages/CommissionDashboard';
import AdminDisputes from '../admin/pages/DisputeSummary';
import AdminUsers from '../admin/pages/ManageUsers';
import AdminProjects from '../admin/pages/MonitorProjects';
import AdminTasks from '../admin/pages/MonitorTasks';
import AdminMessages from '../admin/pages/Messages';
import AdminStats from '../admin/pages/Stats';
import AdminSettings from '../admin/pages/Settings';

const AppRoutes = () => (
  <Routes>
    {/* Root */}
    <Route path="/" element={<BlankLayout><LandingPage /></BlankLayout>} />
    <Route path="/unauthorized" element={<BlankLayout><Unauthorized /></BlankLayout>} />
    <Route path="/404" element={<BlankLayout><NotFound /></BlankLayout>} />

    {/* ─── CLIENT ─── */}
    <Route path="/client/dashboard" element={<ClientLayout><ClientDashboard /></ClientLayout>} />
    <Route path="/client/profile" element={<ClientLayout><ClientProfile /></ClientLayout>} />
    <Route path="/client/messages" element={<ClientLayout><ClientMessages /></ClientLayout>} />
    <Route path="/client/my-jobs" element={<ClientLayout><ClientMyJobs /></ClientLayout>} />
    <Route path="/client/all-proposals" element={<ClientLayout><ClientAllProposals /></ClientLayout>} />
    <Route path="/client/post-job" element={<ClientLayout><ClientPostJob /></ClientLayout>} />
    <Route path="/client/purchases" element={<ClientLayout><ClientPurchases /></ClientLayout>} />
    <Route path="/client/wallet" element={<ClientLayout><ClientWallet /></ClientLayout>} />
    <Route path="/client/marketplace" element={<ClientLayout><ClientMarketplace /></ClientLayout>} />
    <Route path="/client/ai-assistant" element={<ClientLayout><ClientAIAssistant /></ClientLayout>} />
    <Route path="/client/settings" element={<ClientLayout><ClientSettings /></ClientLayout>} />

    {/* ─── DEVELOPER ─── */}
    <Route path="/developer/dashboard" element={<DeveloperLayout><DeveloperDashboard /></DeveloperLayout>} />
    <Route path="/developer/profile" element={<DeveloperLayout><DeveloperProfile /></DeveloperLayout>} />
    <Route path="/developer/messages" element={<DeveloperLayout><DeveloperMessages /></DeveloperLayout>} />
    <Route path="/developer/find-jobs" element={<DeveloperLayout><DeveloperFindJobs /></DeveloperLayout>} />
    <Route path="/developer/find-jobs/:id" element={<DeveloperLayout><DeveloperJobDetails /></DeveloperLayout>} />
    <Route path="/developer/my-proposals" element={<DeveloperLayout><DeveloperMyProposals /></DeveloperLayout>} />
    <Route path="/developer/active-projects" element={<DeveloperLayout><DeveloperActiveProjects /></DeveloperLayout>} />
    <Route path="/developer/post-project" element={<DeveloperLayout><DeveloperPostProject /></DeveloperLayout>} />
    <Route path="/developer/ai-tools" element={<DeveloperLayout><DeveloperAITools /></DeveloperLayout>} />
    <Route path="/developer/status" element={<DeveloperLayout><DeveloperStatus /></DeveloperLayout>} />
    <Route path="/developer/wallet" element={<DeveloperLayout><DeveloperWallet /></DeveloperLayout>} />
    <Route path="/developer/marketplace" element={<DeveloperLayout><DeveloperMarketplace /></DeveloperLayout>} />
    <Route path="/developer/purchases" element={<DeveloperLayout><DeveloperPurchases /></DeveloperLayout>} />
    <Route path="/developer/settings" element={<DeveloperLayout><DeveloperSettings /></DeveloperLayout>} />

    {/* ─── ADMIN ─── */}
    <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
    <Route path="/admin/commission" element={<AdminLayout><AdminCommission /></AdminLayout>} />
    <Route path="/admin/disputes" element={<AdminLayout><AdminDisputes /></AdminLayout>} />
    <Route path="/admin/users" element={<AdminLayout><AdminUsers /></AdminLayout>} />
    <Route path="/admin/projects" element={<AdminLayout><AdminProjects /></AdminLayout>} />
    <Route path="/admin/tasks" element={<AdminLayout><AdminTasks /></AdminLayout>} />
    <Route path="/admin/messages" element={<AdminLayout><AdminMessages /></AdminLayout>} />
    <Route path="/admin/stats" element={<AdminLayout><AdminStats /></AdminLayout>} />
    <Route path="/admin/settings" element={<AdminLayout><AdminSettings /></AdminLayout>} />

    {/* Fallback */}
    <Route path="*" element={<BlankLayout><NotFound /></BlankLayout>} />
  </Routes>
);

export default AppRoutes;
