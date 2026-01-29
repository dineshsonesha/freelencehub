import ClientHeader from "@/components/client-components/ClientHeader";
import ClientSidebar from "@/components/client-components/ClientSidebar";
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

export default function ClientLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const location = useLocation();

  // 1. Theme Toggle Logic
  useEffect(() => {
    // Check system preference on mount or default to false
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // 2. Dynamic Title based on route (Optional professional touch)
  const getPageTitle = () => {
    const path = location.pathname.split("/")[1];
    if (!path) return "Dashboard";
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-black transition-colors duration-300 overflow-hidden font-sans">
      <ClientSidebar
        isOpen={isMobileSidebarOpen}
        setIsOpen={setIsMobileSidebarOpen}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />

      <div className="flex flex-col flex-1 w-full relative transition-all duration-300 ease-in-out lg:ml-64">
        <ClientHeader
          onMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          title={getPageTitle()}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}