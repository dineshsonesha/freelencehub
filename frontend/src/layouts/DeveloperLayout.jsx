import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Search, FileText, FolderOpen, MessageSquare,
  Wallet, UserCircle, Settings, LogOut, Menu, X, Code2, ChevronLeft,
  PlusSquare, BarChart2, Store, Sparkles, ShoppingBag
} from 'lucide-react';

const NAV = [
  { to: '/developer',              icon: LayoutDashboard, label: 'Dashboard',      end: true },
  { to: '/developer/find-work',    icon: Search,          label: 'Find Jobs' },
  { to: '/developer/proposals',    icon: FileText,        label: 'My Proposals' },
  { to: '/developer/projects',     icon: FolderOpen,      label: 'Active Projects' },
  { to: '/developer/post-project', icon: PlusSquare,   label: 'Sell a Project' },
  { to: '/marketplace',            icon: Store,         label: 'Marketplace' },
  { to: '/developer/purchases',    icon: ShoppingBag,   label: 'My Purchases' },
  { to: '/developer/messages',     icon: MessageSquare, label: 'Messages' },
  { to: '/developer/wallet',       icon: Wallet,          label: 'Earnings' },
  { to: '/developer/stats',        icon: BarChart2,       label: 'Statistics' },
  { to: '/developer/ai-tools',     icon: Sparkles,        label: 'AI Tools' },
];
const BOTTOM = [
  { to: '/developer/profile',  icon: UserCircle, label: 'Profile' },
  { to: '/developer/settings', icon: Settings,   label: 'Settings' },
];

export default function DeveloperLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/auth', { replace: true }); };

  const NavItems = ({ mobile = false }) => (
    <>
      <nav className="flex-1 py-3 overflow-y-auto">
        <div className="space-y-0.5 px-2">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive?'bg-purple-50 text-purple-700':'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              onClick={() => mobile && setMobileOpen(false)}>
              <Icon className="w-4 h-4 flex-shrink-0"/>
              {(!collapsed || mobile) && label}
            </NavLink>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 px-2 space-y-0.5">
          {BOTTOM.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive?'bg-purple-50 text-purple-700':'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              onClick={() => mobile && setMobileOpen(false)}>
              <Icon className="w-4 h-4 flex-shrink-0"/>
              {(!collapsed || mobile) && label}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className="p-3 border-t border-slate-100">
        <button onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed && !mobile ? 'justify-center' : ''}`}>
          <LogOut className="w-4 h-4 flex-shrink-0"/>
          {(!collapsed || mobile) && 'Logout'}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-slate-100`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center"><Code2 className="w-4 h-4 text-white"/></div>
              <span className="font-bold text-slate-800">FreelanceHub</span>
            </div>
          )}
          <button onClick={() => setCollapsed(v => !v)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}/>
          </button>
        </div>
        <div className={`px-4 py-4 border-b border-slate-100 ${collapsed ? 'hidden' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 text-sm truncate">{user?.name}</p>
                <p className="text-xs text-purple-600 font-medium">Developer Account</p>
              </div>
            )}
          </div>
        </div>
        <NavItems />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)}/>
          <div className="relative z-50 flex flex-col w-60 bg-white shadow-xl">
            <div className="flex items-center justify-between px-4 py-5 border-b">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center"><Code2 className="w-4 h-4 text-white"/></div>
                <span className="font-bold text-slate-800">FreelanceHub</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4"/></button>
            </div>
            <div className="px-4 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm truncate">{user?.name}</p>
                  <p className="text-xs text-purple-600 font-medium">Developer Account</p>
                </div>
              </div>
            </div>
            <NavItems mobile />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-4 md:hidden">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100"><Menu className="w-5 h-5"/></button>
          <span className="font-semibold text-slate-800">Developer Dashboard</span>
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
