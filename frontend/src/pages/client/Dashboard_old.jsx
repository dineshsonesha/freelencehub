import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { messagesApi, proposalsApi, tasksApi, walletApi } from '../../lib/api';
import {
  Briefcase,
  TrendingUp,
  CheckCircle2,
  Users,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const STATUS_STYLES = {
  OPEN: 'bg-emerald-500/20 text-emerald-300',
  IN_PROGRESS: 'bg-indigo-500/20 text-indigo-300',
  PAYMENT_HELD: 'bg-amber-500/20 text-amber-300',
  SUBMITTED: 'bg-sky-500/20 text-sky-300',
  COMPLETED: 'bg-slate-400/20 text-slate-100',
  CANCELLED: 'bg-rose-500/20 text-rose-300',
};

const PROPOSAL_STATUS = {
  PENDING: 'bg-amber-400 text-slate-900',
  SHORTLISTED: 'bg-sky-400 text-slate-900',
  ACCEPTED: 'bg-emerald-400 text-slate-900',
  REJECTED: 'bg-rose-400 text-slate-900',
};

function formatDate(value) {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getSkills(task) {
  return task.techSkills || task.skillsRequired || task.skills || [];
}

function getProposalCount(task) {
  if (Array.isArray(task.proposals)) return task.proposals.length;
  return Number(task.proposalCount || 0);
}

function getBudget(task) {
  if (typeof task.budget === 'number') {
    return `₹${task.budget.toLocaleString()}`;
  }

  if (task.budget && typeof task.budget === 'object') {
    const min = Number(task.budget.min || task.minBudget || 0);
    const max = Number(task.budget.max || task.maxBudget || min);
    if (min && max && min !== max) {
      return `₹${min.toLocaleString()}–₹${max.toLocaleString()}`;
    }
    if (max) return `₹${max.toLocaleString()}`;
  }

  if (task.minBudget || task.maxBudget) {
    return `₹${Number(task.minBudget || 0).toLocaleString()}–₹${Number(task.maxBudget || task.minBudget || 0).toLocaleString()}`;
  }

  return 'Budget TBD';
}

function getDeveloperName(proposal) {
  return (
    proposal?.freelancer?.name ||
    proposal?.freelancerId?.name ||
    proposal?.developer?.name ||
    proposal?.developerId?.name ||
    'Developer'
  );
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentProposals, setRecentProposals] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);

      const [tasksRes, walletRes, unreadRes] = await Promise.allSettled([
        tasksApi.getMyTasks(),
        walletApi.get(),
        messagesApi.getUnreadCount(),
      ]);

      const myTasks = tasksRes.status === 'fulfilled' ? (tasksRes.value?.data || []) : [];
      setTasks(myTasks);
      setWallet(walletRes.status === 'fulfilled' ? walletRes.value?.data : null);
      setUnreadCount(
        unreadRes.status === 'fulfilled'
          ? Number(unreadRes.value?.data?.count || unreadRes.value?.data || 0)
          : 0
      );

      const proposalTargets = myTasks.slice(0, 4);
      const proposalCalls = await Promise.allSettled(
        proposalTargets.map((task) => proposalsApi.getByTask(task._id))
      );

      const merged = [];
      proposalCalls.forEach((result, index) => {
        if (result.status !== 'fulfilled') return;
        const task = proposalTargets[index];
        const rows = result.value?.data || [];
        rows.forEach((proposal) => {
          merged.push({
            ...proposal,
            taskId: task?._id,
            taskTitle: task?.title || 'Untitled Task',
          });
        });
      });

      merged.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setRecentProposals(merged.slice(0, 3));
      setLoading(false);
    };

    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const totalJobs = tasks.length;
    const activeJobs = tasks.filter((task) => ['OPEN', 'IN_PROGRESS', 'PAYMENT_HELD'].includes(task.status)).length;
    const completedJobs = tasks.filter((task) => task.status === 'COMPLETED').length;
    const totalProposals = tasks.reduce((sum, task) => sum + getProposalCount(task), 0);

    return {
      totalJobs,
      activeJobs,
      completedJobs,
      totalProposals,
      walletBalance: Number(wallet?.balance || 0),
      pendingRelease: Number(wallet?.escrowBalance || 0),
    };
  }, [tasks, wallet]);

  const recentJobs = useMemo(() => tasks.slice(0, 4), [tasks]);

  const statCards = [
    {
      title: 'Total Jobs',
      value: stats.totalJobs,
      note: '+2 this month',
      icon: Briefcase,
      iconWrap: 'bg-indigo-500/15 text-indigo-300',
      bar: 'before:bg-indigo-400',
    },
    {
      title: 'Active Jobs',
      value: stats.activeJobs,
      note: '+1 this week',
      icon: TrendingUp,
      iconWrap: 'bg-emerald-500/15 text-emerald-300',
      bar: 'before:bg-emerald-400',
    },
    {
      title: 'Completed',
      value: stats.completedJobs,
      note: 'all time',
      icon: CheckCircle2,
      iconWrap: 'bg-amber-500/15 text-amber-300',
      bar: 'before:bg-amber-400',
    },
    {
      title: 'Total Proposals',
      value: stats.totalProposals,
      note: `+${unreadCount} new`,
      icon: Users,
      iconWrap: 'bg-rose-500/15 text-rose-300',
      bar: 'before:bg-rose-400',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-9 w-72 mb-2 bg-slate-700/50" />
            <Skeleton className="h-4 w-64 bg-slate-700/40" />
          </div>
          <Skeleton className="h-11 w-32 rounded-full bg-slate-700/50" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((key) => (
            <Skeleton key={key} className="h-32 rounded-2xl bg-slate-700/50" />
          ))}
        </div>
        <Skeleton className="h-[420px] rounded-2xl bg-slate-700/40" />
      </div>
    );
  }

  return (
    <div className="space-y-5 text-slate-100 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-4xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0] || 'Client'} 👋</h2>
          <p className="text-slate-300 mt-1 text-lg">Here's what's happening with your projects today.</p>
        </div>
        <button
          onClick={() => navigate('/client/post-job')}
          className="h-12 px-6 rounded-full bg-[#7f8fff] text-slate-900 font-semibold flex items-center gap-2 hover:brightness-110 transition"
        >
          <Plus className="w-4 h-4" />
          Post a Job
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={`relative overflow-hidden rounded-2xl bg-[#2a3752] border border-[#354767] px-5 py-5 before:absolute before:right-0 before:top-0 before:h-full before:w-1 ${card.bar}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-300 text-lg">{card.title}</p>
                  <p className="text-5xl font-bold mt-2 leading-none">{card.value}</p>
                  <p className="text-sm text-emerald-300 mt-4">↗ {card.note}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${card.iconWrap}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-2xl border border-[#324463] bg-[#2a3752] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#324463] flex items-center justify-between">
            <h3 className="text-4xl font-bold">Recent Jobs</h3>
            <Link to="/client/my-jobs" className="text-[#7f8fff] font-semibold flex items-center gap-1 hover:brightness-110">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-[#324463]">
            {recentJobs.length === 0 ? (
              <div className="px-5 py-10 text-slate-300">No jobs posted yet.</div>
            ) : (
              recentJobs.map((task) => {
                const skills = getSkills(task).slice(0, 3);
                const statusClass = STATUS_STYLES[task.status] || 'bg-slate-500/20 text-slate-200';

                return (
                  <button
                    key={task._id}
                    className="w-full text-left px-5 py-4 hover:bg-[#314363] transition"
                    onClick={() => navigate(`/client/proposals/${task._id}`)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-2xl font-bold truncate">{task.title}</p>
                        <p className="text-slate-300 mt-1 text-lg">
                          {task.category || 'General'} · {formatDate(task.createdAt || task.postedAt)}
                        </p>

                        <div className="flex items-center flex-wrap gap-2 mt-3">
                          {skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-full border border-[#4c6288] text-sm text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-bold ${statusClass}`}>
                          {String(task.status || 'OPEN').replace('_', ' ')}
                        </span>
                        <p className="text-slate-300 mt-8 text-lg">
                          {getProposalCount(task)} proposals · {getBudget(task)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#5f6cf6] to-[#8b63f2] p-5">
            <p className="text-slate-200 text-lg">Wallet Balance</p>
            <p className="text-6xl font-extrabold mt-2">₹{stats.walletBalance.toLocaleString()}</p>
            <p className="text-slate-200 mt-3 text-lg">₹{stats.pendingRelease.toLocaleString()} pending release</p>
            <button
              onClick={() => navigate('/client/wallet')}
              className="mt-5 px-4 py-2 rounded-xl bg-white/25 text-white font-semibold hover:bg-white/35 transition"
            >
              Wallet
            </button>
          </div>

          <div className="rounded-2xl border border-[#324463] bg-[#2a3752] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#324463] flex items-center justify-between">
              <h3 className="text-4xl font-bold">New Proposals</h3>
              <button
                onClick={() => navigate('/client/proposals')}
                className="text-[#7f8fff] font-semibold hover:brightness-110"
              >
                All
              </button>
            </div>

            <div className="px-5 py-4 space-y-4">
              {recentProposals.length === 0 ? (
                <p className="text-slate-300">No new proposals yet.</p>
              ) : (
                recentProposals.map((proposal) => {
                  const name = getDeveloperName(proposal);
                  const amount = Number(proposal.bidAmount || proposal.amount || 0);
                  const proposalStatus = String(proposal.status || 'PENDING').toUpperCase();
                  const badgeClass = PROPOSAL_STATUS[proposalStatus] || 'bg-slate-300 text-slate-900';

                  return (
                    <button
                      key={proposal._id}
                      onClick={() => navigate(`/client/proposals/${proposal.taskId}`)}
                      className="w-full text-left flex items-start gap-3 hover:bg-[#314363] rounded-xl p-2 transition"
                    >
                      <div className="h-11 w-11 rounded-full bg-slate-600 flex items-center justify-center font-semibold shrink-0">
                        {name.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="text-2xl font-bold truncate">{name}</p>
                        <p className="text-slate-300 truncate text-lg">{proposal.taskTitle}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-[#7f8fff] font-bold text-lg">₹{amount.toLocaleString()}</span>
                          <span className={`px-2.5 py-1 rounded-full text-sm font-bold ${badgeClass}`}>
                            {proposalStatus.charAt(0) + proposalStatus.slice(1).toLowerCase()}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

