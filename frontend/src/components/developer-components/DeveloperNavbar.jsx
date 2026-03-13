import React, { useEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FiHome,
  FiCode,
  FiBriefcase,
  FiAward,
  FiShoppingBag,
  FiMessageSquare,
  FiDollarSign,
  FiSettings,
  FiLogOut,
  FiTrendingUp,
  FiEdit2,
} from "react-icons/fi";
import { HiChevronDoubleLeft, HiChevronDoubleRight } from "react-icons/hi";

export default function DeveloperNavbar({ isMobileOpen, setIsMobileOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery({ query: "(max-width: 767px)" });
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const menuItems = [
    { path: "/developer", icon: <FiHome size={20} />, label: "Dashboard" },
    { path: "/developer/profile", icon: <FiEdit2 size={20} />, label: "My Profile" },
    { path: "/developer/find-work", icon: <FiBriefcase size={20} />, label: "Find Work" },
    { path: "/marketplace/projects", icon: <FiShoppingBag size={20} />, label: "Marketplace" },
    { path: "/developer/proposals", icon: <FiCode size={20} />, label: "Proposals" },
    { path: "/developer/projects", icon: <FiAward size={20} />, label: "Active Projects" },
    { path: "/developer/messages", icon: <FiMessageSquare size={20} />, label: "Messages" },
    { path: "/developer/earnings", icon: <FiDollarSign size={20} />, label: "Earnings" },
  ];

  const secondaryItems = [
    { path: "/developer/stats", icon: <FiTrendingUp size={20} />, label: "Statistics" },
    { path: "/developer/settings", icon: <FiSettings size={20} />, label: "Settings" },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-50 top-0 left-0 h-screen bg-[#0f0f0f] text-zinc-300 flex flex-col justify-between transition-all duration-300 ease-in-out
        ${collapsed ? "w-[72px]" : "w-64"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Header Logo */}
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-colors duration-200"
              onClick={() => {
                if (isMobile) setIsMobileOpen(false);
                else setCollapsed(!collapsed);
              }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            {!collapsed && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                </div>
                <span className="font-bold text-xl tracking-tight text-white">
                  Portal
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide px-3 py-2">
          <div className="space-y-1">
            {menuItems.map((item, idx) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={idx}
                  to={item.path}
                  onClick={() => isMobile && setIsMobileOpen(false)}
                  className={`group flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 relative
                    ${collapsed ? "justify-center" : ""}
                    ${
                      isActive
                        ? "bg-white/10 text-white font-medium"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                  title={collapsed ? item.label : ""}
                >
                  <span className={`flex-shrink-0 ${isActive ? "text-white" : ""}`}>
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <>
                      <span className="ml-4 text-sm">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="ml-auto bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}

            {/* Divider */}
            <div className="my-4 border-t border-white/10 relative">
              {!collapsed && (
                <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-[#0f0f0f] px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Library
                </span>
              )}
            </div>

            {secondaryItems.map((item, idx) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={idx}
                  to={item.path}
                  onClick={() => isMobile && setIsMobileOpen(false)}
                  className={`group flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 relative
                    ${collapsed ? "justify-center" : ""}
                    ${
                      isActive
                        ? "bg-white/10 text-white font-medium"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                  title={collapsed ? item.label : ""}
                >
                  <span className={`flex-shrink-0 ${isActive ? "text-white" : ""}`}>
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <span className="ml-4 text-sm">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User Profile Footer */}
        <div className="p-4">
          <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer`} onClick={handleLogout}>
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name ?? 'U')}&background=8b5cf6&color=fff`}
                alt={user?.name ?? 'User'}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              {!collapsed && (
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-white truncate">
                    {user?.name ?? 'User'}
                  </h4>
                  <p className="text-xs text-zinc-500 truncate">{user?.email ?? ''}</p>
                </div>
              )}
            </div>

            {!collapsed && (
              <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
