import React, { createContext, useContext, useState } from 'react';

const LayoutContext =
  (import.meta.hot?.data?.LayoutContext) ?? createContext();
if (import.meta.hot) {
  import.meta.hot.data.LayoutContext = LayoutContext;
}

export const useLayout = () => useContext(LayoutContext);

export const LayoutProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);
  const toggleMobile = () => setMobileOpen((prev) => !prev);
  const closeMobile = () => setMobileOpen(false);

  return (
    <LayoutContext.Provider
      value={{
        sidebarOpen,
        sidebarCollapsed,
        mobileOpen,
        toggleSidebar,
        toggleMobile,
        closeMobile,
        setSidebarOpen,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
};
