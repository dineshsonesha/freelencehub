import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, MessageSquare, BarChart2,
  Settings, LogOut, Menu, X, ShieldCheck, ChevronLeft, DollarSign, Briefcase, AlertTriangle, ShoppingBag
} from 'lucide-react';

const NAV = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard',        end: true },
  { to: '/admin/users',        icon: Users,           label: 'Manage Users' },
  { to: '/admin/projects',     icon: Briefcase,       label: 'Approve Projects' },
  { to: '/admin/tasks',        icon: Briefcase,       label: 'Monitor Tasks' },
  { to: '/admin/purchases',    icon: ShoppingBag,     label: 'Purchases' },
  { to: '/admin/messages',     icon: MessageSquare,   label: 'Messages' },
  { to: '/admin/commissions',  icon: DollarSign,      label: 'Commissions' },
  { to: '/admin/dispute',      icon: AlertTriangle,   label: 'Dispute AI' },
  { to: '/admin/stats',        icon: BarChart2,       label: 'Statistics' },
  { to: '/admin/settings',     icon: Settings,        label: 'Settings' },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/admin/login', { replace: true }); };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col bg-slate-900 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-slate-700`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-white"/></div>
              <span className="font-bold text-white">Admin Panel</span>
            </div>
          )}
          <button onClick={() => setCollapsed(v => !v)} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400">
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}/>
          </button>
        </div>
        {!collapsed && (
          <div className="px-4 py-3 border-b border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-blue-400">{user?.name?.[0]?.toUpperCase() || 'A'}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.name || 'Admin'}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
        <nav className="flex-1 py-3 overflow-y-auto">
          <div className="space-y-0.5 px-2">
            {NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive?'bg-blue-600 text-white':'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Icon className="w-4 h-4 flex-shrink-0"/>
                {!collapsed && label}
              </NavLink>
            ))}
          </div>
        </nav>
        <div className="p-3 border-t border-slate-700">
          <button onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors ${collapsed ? 'justify-center' : ''}`}>
            <LogOut className="w-4 h-4 flex-shrink-0"/>
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)}/>
          <div className="relative z-50 flex flex-col w-60 bg-slate-900 shadow-xl">
            <div className="flex items-center justify-between px-4 py-5 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-white"/></div>
                <span className="font-bold text-white">Admin Panel</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-slate-400 hover:text-white"><X className="w-4 h-4"/></button>
            </div>
            <nav className="flex-1 py-3 overflow-y-auto">
              <div className="space-y-0.5 px-2">
                {NAV.map(({ to, icon: Icon, label, end }) => (
                  <NavLink key={to} to={to} end={end}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive?'bg-blue-600 text-white':'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                    onClick={() => setMobileOpen(false)}>
                    <Icon className="w-4 h-4 flex-shrink-0"/>{label}
                  </NavLink>
                ))}
              </div>
            </nav>
            <div className="p-3 border-t border-slate-700">
              <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors">
                <LogOut className="w-4 h-4"/>Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-4 md:hidden">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100"><Menu className="w-5 h-5"/></button>
          <span className="font-semibold text-slate-800">Admin Panel</span>
        </header>
        <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-4 md:px-6 md:py-6">
          <div className="w-full max-w-screen-2xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
