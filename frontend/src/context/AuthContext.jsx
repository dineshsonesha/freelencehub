import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../lib/api';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    // Legacy cleanup (older code used localStorage)
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  useEffect(() => {
    const init = async () => {
      const sessionToken = sessionStorage.getItem('token');
      const legacyToken = localStorage.getItem('token');

      // One-time migration: move legacy localStorage session into sessionStorage
      // so each tab can hold a different login.
      if (!sessionToken && legacyToken) {
        sessionStorage.setItem('token', legacyToken);
        const legacyUser = localStorage.getItem('user');
        if (legacyUser) sessionStorage.setItem('user', legacyUser);
      }

      const token = sessionStorage.getItem('token');
      if (!token) { setLoading(false); return; }
      try {
        const res = await authApi.profile();
        if (res.success && res.data) {
          // getUserById returns { user, profile } — extract just the user object
          const userData = res.data.user || res.data;
          setUser(userData);
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [logout]);

  const login = (userData, token) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('user', JSON.stringify(userData));
    // Ensure legacy storage doesn't override other tabs
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
