import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../lib/api';

const normalizeUserAvatar = (rawUser) => {
  if (!rawUser) return rawUser;

  const profileImage = rawUser.profilePicture || rawUser.avatar || '';

  return {
    ...rawUser,
    profilePicture: profileImage,
    avatar: profileImage,
  };
};

// Preserve the same context object across HMR reloads so that
// useContext() in already-loaded modules still resolves correctly.
const AuthContext =
  (import.meta.hot?.data?.AuthContext) ?? createContext();
if (import.meta.hot) {
  import.meta.hot.data.AuthContext = AuthContext;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeUserRole = useCallback((rawUser) => {
    if (!rawUser) return rawUser;
    const normalizedAvatarUser = normalizeUserAvatar(rawUser);
    const role = (normalizedAvatarUser.role || '').toString().toUpperCase();
    if (role === 'FREELANCER') {
      return { ...normalizedAvatarUser, role: 'DEVELOPER' };
    }
    return normalizedAvatarUser;
  }, []);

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
        const res = await authApi.me();
        if (res.success && res.data) {
          // /me returns normalized user + profile completion metadata
          const userData = normalizeUserRole(res.data.user || res.data);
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
  }, [logout, normalizeUserRole]);

  const login = (userData, token) => {
    const normalizedUser = normalizeUserRole(userData);
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('user', JSON.stringify(normalizedUser));
    // Ensure legacy storage doesn't override other tabs
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(normalizedUser);
  };

  // Patch specific fields on the in-memory user (e.g. after profile picture update)
  const updateUser = (partialUser) => {
    setUser(prev => {
      const updated = normalizeUserAvatar({ ...prev, ...partialUser });
      sessionStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
