import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { EmptyState } from '../../components/ui/empty-state';
import { Skeleton } from '../../components/ui/skeleton';
import { messagesApi } from '../../lib/api';

export default function AdminMessages() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await messagesApi.getConversations();
        if (!alive) return;
        setConversations(res.data || []);
      } catch (e) {
        if (!alive) return;
        setConversations([]);
        console.error(e);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const items = useMemo(() => {
    const list = conversations || [];
    return list.filter((c) => !!c?.lastMessage);
  }, [conversations]);

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Messages</h1>
        <p className="text-slate-500">Monitor task conversations (read-only).</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <Skeleton className="h-5 w-40 rounded" />
          </div>
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-2/3 rounded" />
                  <Skeleton className="h-3 w-1/2 rounded mt-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations found"
          description="Once tasks have messages, they will appear here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <p className="text-sm font-semibold text-slate-900">All task conversations</p>
            <p className="text-xs text-slate-500 mt-1">Open any task to view its chat history.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((c) => {
              const task = c.task;
              const last = c.lastMessage;
              const title = task?.title || 'Task';
              const parties = `${task?.clientId?.name || 'Client'} ↔ ${task?.developerId?.name || 'Unassigned'}`;
              const preview = last?.message || 'No messages yet';
              const time = last?.createdAt ? new Date(last.createdAt).toLocaleString() : '';

              return (
                <button
                  key={task?._id}
                  type="button"
                  onClick={() => navigate(`task/${task._id}`)}
                  className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center gap-4"
                >
                  <div className="p-3 bg-slate-100 text-slate-700 rounded-xl flex-shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-slate-900 truncate">{title}</p>
                      <p className="text-xs text-slate-400 flex-shrink-0">{time}</p>
                    </div>
                    <p className="text-sm text-slate-500 truncate mt-1">
                      <span className="font-medium text-slate-700">{parties}:</span> {preview}
                    </p>
                  </div>
                  <span className="ml-auto text-xs text-slate-400">View</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
