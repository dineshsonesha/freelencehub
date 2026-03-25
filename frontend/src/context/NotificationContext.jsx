import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { notificationsApi } from '../lib/api';

const NotificationContext = (import.meta.hot?.data?.NotificationContext) ?? createContext();
if (import.meta.hot) {
  import.meta.hot.data.NotificationContext = NotificationContext;
}

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};

const MAX_ITEMS = 30;

function buildSocketUrl() {
  const explicit = import.meta.env.VITE_SOCKET_URL;
  if (explicit) return explicit;
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    // If VITE_API_URL is https://api.example.com/api, socket should be https://api.example.com
    return apiUrl.replace(/\/api\/?$/, '');
  }
  // Production fallback if environment variables are somehow missing but we are on a known domain
  if (window.location.hostname !== 'localhost') {
    return window.location.origin; // Likely same origin if using a proxy or combined deployment
  }
  return 'http://localhost:5000';
}


function toItem(payload = {}) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: payload.title || 'Notification',
    message: payload.message || payload.type || 'You have a new update',
    createdAt: payload.createdAt || new Date().toISOString(),
    taskId: payload.taskId || null,
    read: false,
  };
}

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setItems([]);
      setUnreadCount(0);
      setConnected(false);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    let active = true;
    notificationsApi.list({ page: 1, limit: 20 })
      .then((res) => {
        if (!active) return;
        setItems(res?.data?.items || []);
        setUnreadCount(res?.data?.unreadCount || 0);
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
        setUnreadCount(0);
      });

    const token = sessionStorage.getItem('token');
    if (!token) return () => { active = false; };

    const socket = io(buildSocketUrl(), {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    const onIncoming = (payload) => {
      setItems((prev) => [toItem(payload), ...prev].slice(0, MAX_ITEMS));
      setUnreadCount((count) => count + 1);
    };

    socket.on('notification', onIncoming);
    socket.on('message_notification', onIncoming);
    socket.on('admin_notification', onIncoming);
    socket.on('task_submitted', onIncoming);
    socket.on('proposal_accepted', onIncoming);
    socket.on('escrow_held', onIncoming);
    socket.on('payment_released', onIncoming);
    socket.on('resolution:executed', onIncoming);
    socket.on('report:response', onIncoming);

    return () => {
      active = false;
      socket.off('notification', onIncoming);
      socket.off('message_notification', onIncoming);
      socket.off('admin_notification', onIncoming);
      socket.off('task_submitted', onIncoming);
      socket.off('proposal_accepted', onIncoming);
      socket.off('escrow_held', onIncoming);
      socket.off('payment_released', onIncoming);
      socket.off('resolution:executed', onIncoming);
      socket.off('report:response', onIncoming);
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, user]);

  const value = useMemo(() => ({
    connected,
    items,
    unreadCount,
    markAllRead: () => {
      notificationsApi.markAllRead().catch(() => {});
      setItems((prev) => prev.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    },
    clearAll: () => {
      setItems([]);
      setUnreadCount(0);
    },
  }), [connected, items, unreadCount]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
