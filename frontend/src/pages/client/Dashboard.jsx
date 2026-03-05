import React, { useEffect, useState } from 'react';
import {
  Grid, Box, Typography, Button, Card, CardContent, Chip, Avatar,
  CircularProgress, Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  WorkOutlined, TrendingUpOutlined, CheckCircleOutlined, PersonOutlined,
  AddOutlined,
} from '@mui/icons-material';
import StatCard from '../../shared/components/StatCard';
import StatusBadge from '../../shared/components/StatusBadge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { tasksApi, walletApi, proposalsApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const ACTIVE_STATUSES = ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED', 'DISPUTED'];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tasks, setTasks]       = useState([]);
  const [proposals, setProposals] = useState([]);
  const [wallet, setWallet]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch tasks and wallet in parallel
        const [tasksRes, walletRes] = await Promise.all([
          tasksApi.getMyTasks(),
          walletApi.get(),
        ]);

        if (cancelled) return;

        const fetchedTasks = tasksRes?.data ?? [];
        setTasks(fetchedTasks);
        setWallet(walletRes?.data ?? null);

        // Fetch proposals for all tasks in parallel
        if (fetchedTasks.length > 0) {
          const proposalResults = await Promise.all(
            fetchedTasks.map(t =>
              proposalsApi.getByTask(t._id).then(r => {
                const list = r?.data ?? [];
                // Enrich each proposal with the task title
                return list.map(p => ({ ...p, _taskTitle: t.title }));
              }).catch(() => [])
            )
          );
          if (!cancelled) {
            const flat = proposalResults
              .flat()
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setProposals(flat);
          }
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load dashboard data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, []);

  // Compute stats from real data
  const totalJobs      = tasks.length;
  const activeJobs     = tasks.filter(t => ACTIVE_STATUSES.includes(t.status)).length;
  const completedJobs  = tasks.filter(t => t.status === 'COMPLETED').length;
  const totalProposals = proposals.length;

  const cards = [
    { title: 'Total Jobs',       value: totalJobs,      icon: WorkOutlined,       color: '#6366f1', trend: 'up', trendValue: 'all posted', subtitle: '' },
    { title: 'Active Jobs',      value: activeJobs,     icon: TrendingUpOutlined, color: '#10b981', trend: 'up', trendValue: 'in progress' },
    { title: 'Completed',        value: completedJobs,  icon: CheckCircleOutlined, color: '#f59e0b', subtitle: 'all time' },
    { title: 'Total Proposals',  value: totalProposals, icon: PersonOutlined,      color: '#ef4444', trend: 'up', trendValue: 'received' },
  ];

  const firstName = user?.name?.split(' ')[0] ?? 'there';

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error" action={
          <Button size="small" onClick={() => window.location.reload()}>Retry</Button>
        }>{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      {/* Welcome */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Welcome back, {firstName} 👋</Typography>
          <Typography variant="body2" color="text.secondary">Here's what's happening with your projects today.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => navigate('/client/post-job')} sx={{ borderRadius: 2 }}>
          Post a Job
        </Button>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3, width: '100%', minWidth: 0 }}>
        {cards.map((c) => (
          <Grid size={{ xs: 6, sm: 6, lg: 3 }} key={c.title} sx={{ minWidth: 0 }}>
            <StatCard {...c} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} sx={{ width: '100%', minWidth: 0, alignItems: 'stretch' }}>
        {/* Recent Jobs */}
        <Grid size={{ xs: 12, lg: 8 }} sx={{ minWidth: 0 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                <Typography variant="h6" fontWeight={700}>Recent Jobs</Typography>
                <Button size="small" onClick={() => navigate('/client/my-jobs')}>View All</Button>
              </Box>
              {tasks.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                  No jobs posted yet. Post your first job!
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {[...tasks]
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 4)
                    .map(job => (
                      <Box
                        key={job._id}
                        sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' }, cursor: 'pointer' }}
                        onClick={() => navigate('/client/my-jobs')}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="subtitle2" fontWeight={600}>{job.title}</Typography>
                            <Typography variant="caption" color="text.secondary">{job.duration} · {formatDate(job.createdAt)}</Typography>
                          </Box>
                          <StatusBadge status={job.status} />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                          {(job.techSkills ?? []).slice(0, 3).map((s) => (
                            <Chip key={s} label={s} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                          ))}
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                            {formatCurrency(job.budget)}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Wallet + Proposals */}
        <Grid size={{ xs: 12, lg: 4 }} sx={{ minWidth: 0 }}>
          <Grid container spacing={2.5} direction="column" sx={{ width: '100%', minWidth: 0 }}>
            {/* Wallet summary */}
            <Grid size={12} sx={{ width: '100%' }}>
              <Card sx={{ width: '100%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' }}>
                <CardContent>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>Wallet Balance</Typography>
                  <Typography variant="h4" fontWeight={800} my={0.5}>
                    {formatCurrency(wallet?.balance ?? 0)}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.75 }}>
                    Available balance
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Button
                      size="small"
                      variant="contained"
                      sx={{ bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, color: '#fff', mr: 1 }}
                      onClick={() => navigate('/client/wallet')}
                    >
                      Wallet
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Top proposals */}
            <Grid size={12} sx={{ width: '100%' }}>
              <Card sx={{ width: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" fontWeight={700}>New Proposals</Typography>
                    <Button size="small" onClick={() => navigate('/client/all-proposals')}>All</Button>
                  </Box>
                  {proposals.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 1, textAlign: 'center' }}>
                      No proposals received yet.
                    </Typography>
                  ) : (
                    proposals.slice(0, 3).map(p => (
                      <Box key={p._id} sx={{ display: 'flex', gap: 1.5, mb: 2, alignItems: 'flex-start' }}>
                        <Avatar
                          sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}
                        >
                          {(p.developerId?.name ?? 'D').charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {p.developerId?.name ?? 'Developer'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {p._taskTitle ?? 'Task'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <Typography variant="caption" color="primary.main" fontWeight={700}>
                              {formatCurrency(p.bidAmount)}
                            </Typography>
                            <StatusBadge status={p.status} />
                          </Box>
                        </Box>
                      </Box>
                    ))
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;

