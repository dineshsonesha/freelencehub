import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare as MessageSquareIcon, UserRound, Layers } from 'lucide-react';
import { EmptyState } from '../../components/ui/empty-state';
import { Skeleton } from '../../components/ui/skeleton';
import { messagesApi } from '../../lib/api';

export default function ClientMessages() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await messagesApi.getConversationsByUser();
        if (!alive) return;
        setConversations(res.data || []);
      } catch (e) {
        if (!alive) return;
        setConversations([]);
        // Keep UI stable; errors are shown implicitly by empty state.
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
    return list.filter((c) => c?.counterpart?._id);
  }, [conversations]);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6 flex items-center gap-4">
        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
          <MessageSquareIcon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Messages</h1>
          <p className="text-slate-500 text-sm mt-1">Conversations organized by developer.</p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <Skeleton className="h-5 w-40 rounded" />
          </div>
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-2/3 rounded" />
                  <Skeleton className="h-3 w-1/3 rounded mt-2" />
                </div>
                <Skeleton className="h-5 w-10 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareIcon}
          title="No conversations yet"
          description="Once a developer is assigned to a task, you can chat here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <p className="text-sm font-semibold text-slate-900">Conversations by developer</p>
            <p className="text-xs text-slate-500 mt-1">Open a conversation to continue in the related task chat.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((c) => {
              const counterpart = c.counterpart;
              const last = c.lastMessage;
              const unread = Number(c.unreadCount || 0);
              const developerName = counterpart?.name || 'Developer';
              const taskCount = c.tasks?.length || 0;
              const latestTask = c.tasks?.find(t => t?._id?.toString() === c.lastTaskId?.toString()) || c.tasks?.[0];
              const title = latestTask?.title || 'Task';
              const preview = last?.message || 'No messages yet';
              const time = last?.createdAt ? new Date(last.createdAt).toLocaleString() : '';

              return (
                <button
                  key={counterpart?._id}
                  type="button"
                  onClick={() => navigate(`task/${c.lastTaskId || latestTask?._id}`)}
                  className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center gap-4"
                >
                  <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl flex-shrink-0">
                    <UserRound className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-slate-900 truncate">{developerName}</p>
                      <p className="text-xs text-slate-400 flex-shrink-0">{time}</p>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" /> {taskCount} task{taskCount === 1 ? '' : 's'} • Latest: {title}
                    </p>
                    <p className="text-sm text-slate-500 truncate mt-1">
                      <span className="font-medium text-slate-700">Last message:</span> {preview}
                    </p>
                  </div>
                  {unread > 0 ? (
                    <span className="ml-auto bg-emerald-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      {unread}
                    </span>
                  ) : (
                    <span className="ml-auto text-xs text-slate-400">Open</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
