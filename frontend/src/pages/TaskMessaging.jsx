import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { messagesApi, tasksApi, proposalsApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Send, ChevronLeft, Loader2, Circle } from 'lucide-react';
import { Skeleton } from '../components/ui/skeleton';
import { EmptyState } from '../components/ui/empty-state';
import Swal from 'sweetalert2';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export default function TaskMessaging() {
  const { taskId }    = useParams();
  const navigate      = useNavigate();
  const { user }      = useAuth();
  const [messages, setMessages] = useState([]);
  const [task, setTask]         = useState(null);
  const [devId, setDevId]       = useState(null); // fallback when task.developerId is null
  const [loading, setLoading]   = useState(true);
  const [text, setText]         = useState('');
  const [sending, setSending]   = useState(false);
  const [typing, setTyping]     = useState(false);    // other person typing
  const [connected, setConnected] = useState(false);
  const socketRef   = useRef(null);
  const bottomRef   = useRef(null);
  const typingTimer = useRef(null);

  // ── Load task + message history ──────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      tasksApi.getById(taskId),
      messagesApi.getByTask(taskId),
      proposalsApi.getByTask(taskId).catch(() => ({ data: [] })),
    ])
      .then(([t, m, pr]) => {
        const taskData = t.data;
        setTask(taskData);
        setMessages(m.data || []);
        // If task.developerId is missing (legacy data), find it from accepted proposal
        if (!taskData?.developerId) {
          const acc = (pr.data || []).find(p => p.status === 'ACCEPTED');
          if (acc) setDevId(acc.developerId?._id || acc.developerId);
        }
      })
      .catch(err => Swal.fire('Error', err.message || 'Failed to load chat', 'error'))
      .finally(() => setLoading(false));
  }, [taskId]);

  // ── Socket.io connection ─────────────────────────────────────────────────
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect',    () => { setConnected(true);  socket.emit('join_task_room', taskId); });
    socket.on('disconnect', () =>   setConnected(false));

    socket.on('new_message', (msg) => {
      setMessages(prev => {
        // Avoid duplicate if already added optimistically
        if (prev.some(m => m._id && m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on('user_typing',      () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));

    // Payment / workflow events
    socket.on('escrow_held', ({ message: msg }) => {
      Swal.fire({ icon: 'success', title: 'Payment Received!', text: msg || 'Client has paid. Work can now begin!', timer: 3000, toast: true, position: 'top-end', showConfirmButton: false });
    });
    socket.on('task_submitted', ({ message: msg }) => {
      Swal.fire({ icon: 'info', title: 'Work Submitted!', text: msg || 'Developer submitted work for review.', timer: 3000, toast: true, position: 'top-end', showConfirmButton: false });
    });
    socket.on('payment_released', ({ message: msg }) => {
      Swal.fire({ icon: 'success', title: 'Payment Released!', text: msg || 'Admin has released the payment to the developer.', timer: 4000, toast: true, position: 'top-end', showConfirmButton: false });
    });

    return () => { socket.emit('leave_task_room', taskId); socket.disconnect(); };
  }, [taskId]);

  // ── Auto-scroll to bottom ────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // ── Determine receiver ────────────────────────────────────────────────────
  const getReceiverId = useCallback(() => {
    if (!task) return null;
    if (user.role === 'CLIENT') {
      return task.developerId?._id || task.developerId || devId || null;
    }
    return task.clientId?._id || task.clientId || null;
  }, [task, user, devId]);

  // ── Send message ─────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending || user?.role === 'ADMIN') return;

    const receiverId = getReceiverId();
    if (!receiverId) {
      return Swal.fire('Error', 'No recipient found for this task. Ensure a proposal has been accepted.', 'error');
    }

    setSending(true);
    // Optimistic update
    const optimistic = {
      _id: `opt-${Date.now()}`,
      senderId:   { _id: user._id, name: user.name },
      receiverId: { _id: receiverId },
      message:    content,
      createdAt:  new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    setText('');

    try {
      const saved = await messagesApi.send(taskId, receiverId, content);
      // Replace optimistic message with server response
      setMessages(prev => prev.map(m => m._id === optimistic._id ? (saved.data || saved) : m));
      // Emit via socket so other party sees it instantly
      socketRef.current?.emit('send_message', { taskId, content, receiverId });
    } catch (err) {
      // Rollback
      setMessages(prev => prev.filter(m => m._id !== optimistic._id));
      Swal.fire('Error', err.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  // ── Typing indicator ─────────────────────────────────────────────────────
  const handleTyping = (e) => {
    setText(e.target.value);
    if (!socketRef.current) return;
    socketRef.current.emit('typing_start', { taskId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('typing_stop', { taskId });
    }, 1500);
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <Skeleton className="w-32 h-6 rounded-lg" />
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
        <Skeleton className="w-1/2 h-8 rounded-lg mb-2" />
        <Skeleton className="w-1/3 h-4 rounded-lg" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft h-[500px] flex flex-col">
        <div className="flex-1 space-y-4">
          <div className="flex justify-end"><Skeleton className="w-2/3 h-16 rounded-2xl rounded-tr-sm" /></div>
          <div className="flex justify-start"><Skeleton className="w-1/2 h-16 rounded-2xl rounded-tl-sm" /></div>
          <div className="flex justify-end"><Skeleton className="w-3/4 h-20 rounded-2xl rounded-tr-sm" /></div>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 flex gap-4">
          <Skeleton className="flex-1 h-12 rounded-xl" />
          <Skeleton className="w-12 h-12 rounded-xl" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm w-fit">
        <ChevronLeft className="w-4 h-4"/> Back
      </button>

      {/* Task Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{task?.title}</h1>
              <p className="text-slate-500 text-sm mt-0.5">
                {user.role === 'CLIENT'
                  ? `Developer: ${task?.developerId?.name || '—'}`
                  : `Client: ${task?.clientId?.name || '—'}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Circle className={`w-2 h-2 fill-current ${connected ? 'text-emerald-500' : 'text-slate-300'}`}/>
            <span className={connected ? 'text-emerald-600' : 'text-slate-400'}>{connected ? 'Live' : 'Offline'}</span>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden flex flex-col h-[580px]">
        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <EmptyState icon={MessageSquare} title="No messages yet" description="Start the conversation below." />
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const sid  = msg.senderId?._id || msg.senderId;
                const isMine = sid === user._id || sid?.toString() === user._id?.toString();
                return (
                  <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${
                      isMine
                        ? 'bg-indigo-600 text-white rounded-tr-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                    }`}>
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                      <p className={`text-[11px] mt-1.5 font-medium ${isMine ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-5 py-3 shadow-sm">
                    <span className="flex gap-1 items-center text-slate-400 text-sm">
                      <span className="animate-bounce delay-0">·</span>
                      <span className="animate-bounce delay-150">·</span>
                      <span className="animate-bounce delay-300">·</span>
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef}/>
            </div>
          )}
        </div>

        {/* Input */}
        {user?.role !== 'ADMIN' ? (
          <div className="p-4 bg-white border-t border-slate-100">
            <form onSubmit={handleSend} className="flex gap-3">
              <input
                value={text}
                onChange={handleTyping}
                placeholder="Type your message…"
                disabled={sending}
                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm disabled:opacity-60"
                autoComplete="off"
              />
              <button type="submit" disabled={sending || !text.trim()}
                className="flex items-center justify-center w-12 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0">
                {sending ? <Loader2 className="w-5 h-5 animate-spin"/> : <Send className="w-5 h-5"/>}
              </button>
            </form>
          </div>
        ) : (
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-sm text-slate-400">
            Admin view — read-only monitoring
          </div>
        )}
      </div>
    </div>
  );
}

