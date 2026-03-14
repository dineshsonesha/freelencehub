import { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, ChevronLeft, LogOut, UserCircle, Bell, Sun, Moon } from 'lucide-react';
import { useThemeMode } from '../hooks/useTheme';
import { useNotifications } from '../context/NotificationContext';

const DEFAULT_THEME = {
  appBg: 'bg-slate-50 dark:bg-slate-950',
  mainBg: '',
  sidebar: 'bg-white border-slate-200',
  sidebarDivider: 'border-slate-100 dark:border-slate-700',
  brandDot: 'bg-indigo-600',
  avatar: 'from-indigo-500 to-violet-600',
  roleText: 'text-indigo-600',
  activeLink: 'bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-indigo-300',
  link: 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100',
  iconMuted: 'text-slate-500 dark:text-slate-400',
  topbarButton: 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
  header: 'bg-white dark:bg-slate-900',
  headerBorder: 'border-slate-200 dark:border-slate-700',
  title: 'text-slate-900 dark:text-slate-100',
  subtitle: 'text-slate-500 dark:text-slate-400',
  brandText: 'text-slate-900 dark:text-slate-100',
  logoutButton: 'text-slate-600 hover:bg-red-50 hover:text-red-600',
  notificationBadge: 'bg-red-500 text-white',
};

function PageTitle({ title, subtitle, titleClassName, subtitleClassName, showSubtitle }) {
  return (
    <div>
      <h1 className={`text-lg sm:text-[1.8rem] leading-none font-bold ${titleClassName}`}>{title}</h1>
      {showSubtitle && <p className={`text-xs sm:text-sm mt-1 ${subtitleClassName}`}>{subtitle}</p>}
    </div>
  );
}

export default function PanelShell({
  navItems,
  bottomItems = [],
  brand = 'FreelanceHub',
  roleLabel,
  profilePath,
  showTitleSubtitle = true,
  titleSubtitle = 'Manage your workspace from one place.',
  notificationCount = 0,
  logoutRedirect = '/auth',
  theme = {},
}) {
  const mergedTheme = { ...DEFAULT_THEME, ...theme };
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();

  const allLinks = [...navItems, ...bottomItems];
  const pageTitle = useMemo(() => {
    const exact = allLinks.find((item) => item.to === location.pathname);
    if (exact) return exact.label;
    const byPrefix = allLinks.find((item) => item.to !== '/' && location.pathname.startsWith(item.to));
    return byPrefix?.label || 'Dashboard';
  }, [allLinks, location.pathname]);

  const resolvedProfilePath =
    profilePath || `/${(user?.role || '').toLowerCase()}/profile`;

  const handleLogout = () => {
    logout();
    navigate(logoutRedirect, { replace: true });
  };

  const LinkList = ({ mobile = false }) => (
    <>
      <nav className="flex-1 py-3 overflow-y-auto">
        <div className="space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => mobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? mergedTheme.activeLink : mergedTheme.link
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {(!collapsed || mobile) && label}
              {(!collapsed || mobile) && !!badge && (
                <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center bg-indigo-500 text-white">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {bottomItems.length > 0 && (
          <div className={`mt-4 pt-4 border-t px-2 space-y-1 ${mergedTheme.sidebarDivider}`}>
            {bottomItems.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => mobile && setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? mergedTheme.activeLink : mergedTheme.link
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {(!collapsed || mobile) && label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className={`p-3 border-t ${mergedTheme.sidebarDivider}`}>
        {(!collapsed || mobile) ? (
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold ${mergedTheme.avatar}`}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold truncate ${mergedTheme.title}`}>{user?.name || 'User'}</p>
              <p className={`text-xs truncate ${mergedTheme.subtitle}`}>{user?.email || roleLabel}</p>
            </div>
            <button
              onClick={handleLogout}
              className={`p-2 rounded-lg transition-colors ${mergedTheme.logoutButton}`}
              aria-label="logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className={`w-full p-2 rounded-lg transition-colors ${mergedTheme.logoutButton}`}
            aria-label="logout"
          >
            <LogOut className="w-4 h-4 mx-auto" />
          </button>
        )}
      </div>
    </>
  );

  const sidebarBase = `flex flex-col h-full ${mergedTheme.sidebar}`;

  return (
    <div className={`flex h-screen overflow-hidden ${mergedTheme.appBg}`}>
      <aside className={`hidden md:flex ${sidebarBase} border-r transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b ${mergedTheme.sidebarDivider}`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${mergedTheme.brandDot}`}>
                <span className="text-white text-sm font-bold">F</span>
              </div>
              <span className={`font-bold ${mergedTheme.brandText}`}>{brand}</span>
            </div>
          )}
          <button onClick={() => setCollapsed((v) => !v)} className={`p-1.5 rounded-lg ${mergedTheme.topbarButton}`}>
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className={`px-4 py-4 border-b ${mergedTheme.sidebarDivider} ${collapsed ? 'hidden' : ''}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br rounded-full flex items-center justify-center text-white font-bold ${mergedTheme.avatar}`}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className={`font-semibold text-sm truncate ${mergedTheme.title}`}>{user?.name || 'User'}</p>
              <p className={`text-xs font-medium ${mergedTheme.roleText}`}>{roleLabel}</p>
            </div>
          </div>
        </div>

        <LinkList />
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className={`relative z-50 w-64 shadow-xl ${sidebarBase}`}>
            <div className={`flex items-center justify-between px-4 py-5 border-b ${mergedTheme.sidebarDivider}`}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${mergedTheme.brandDot}`}>
                  <span className="text-white text-sm font-bold">F</span>
                </div>
                <span className={`font-bold ${mergedTheme.brandText}`}>{brand}</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className={`p-1.5 rounded-lg ${mergedTheme.topbarButton}`}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`px-4 py-4 border-b ${mergedTheme.sidebarDivider}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 bg-gradient-to-br rounded-full flex items-center justify-center text-white font-bold ${mergedTheme.avatar}`}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className={`font-semibold text-sm truncate ${mergedTheme.title}`}>{user?.name || 'User'}</p>
                  <p className={`text-xs font-medium ${mergedTheme.roleText}`}>{roleLabel}</p>
                </div>
              </div>
            </div>

            <LinkList mobile />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className={`h-16 border-b px-4 sm:px-6 flex items-center justify-between ${mergedTheme.header} ${mergedTheme.headerBorder}`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className={`md:hidden p-2 rounded-lg ${mergedTheme.topbarButton}`}>
              <Menu className="w-5 h-5" />
            </button>
            <PageTitle
              title={pageTitle}
              subtitle={titleSubtitle}
              showSubtitle={showTitleSubtitle}
              titleClassName={mergedTheme.title}
              subtitleClassName={mergedTheme.subtitle}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg ${mergedTheme.topbarButton}`}
              aria-label="toggle theme"
              title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {mode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button className={`relative p-2 rounded-lg ${mergedTheme.topbarButton}`} aria-label="notifications">
              <Bell className="w-4 h-4" />
              {(unreadCount || notificationCount) > 0 && (
                <span className={`absolute -top-1 -right-0.5 min-w-5 h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${mergedTheme.notificationBadge}`}>
                  {unreadCount || notificationCount}
                </span>
              )}
            </button>
            <button onClick={() => navigate(resolvedProfilePath)} className={`p-2 rounded-lg ${mergedTheme.topbarButton}`} aria-label="profile">
              <UserCircle className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className={`flex-1 overflow-y-auto px-3 py-4 sm:px-5 md:px-7 md:py-6 ${mergedTheme.mainBg}`}>
          <div className="w-full max-w-screen-2xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
