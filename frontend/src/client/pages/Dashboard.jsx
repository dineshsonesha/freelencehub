import React from 'react';
import { Grid, Box, Typography, Button, Card, CardContent, Chip, Avatar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  WorkOutlined, TrendingUpOutlined, CheckCircleOutlined, PersonOutlined,
  AddOutlined,
} from '@mui/icons-material';
import StatCard from '../../shared/components/StatCard';
import StatusBadge from '../../shared/components/StatusBadge';
import { clientStats, myJobs, allProposals } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const Dashboard = () => {
  const navigate = useNavigate();

  const cards = [
    { title: 'Total Jobs', value: clientStats.totalJobs, icon: WorkOutlined, color: '#6366f1', trend: 'up', trendValue: '+2 this month', subtitle: '' },
    { title: 'Active Jobs', value: clientStats.activeJobs, icon: TrendingUpOutlined, color: '#10b981', trend: 'up', trendValue: '+1 this week' },
    { title: 'Completed', value: clientStats.completedJobs, icon: CheckCircleOutlined, color: '#f59e0b', subtitle: 'all time' },
    { title: 'Total Proposals', value: clientStats.totalProposals, icon: PersonOutlined, color: '#ef4444', trend: 'up', trendValue: '+8 new' },
  ];

  return (
    <Box>
      {/* Welcome */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Welcome back, Sophia 👋</Typography>
          <Typography variant="body2" color="text.secondary">Here's what's happening with your projects today.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => navigate('/client/post-job')} sx={{ borderRadius: 2 }}>
          Post a Job
        </Button>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {cards.map(c => (
          <Grid item xs={12} sm={6} lg={3} key={c.title}>
            <StatCard {...c} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {/* Recent Jobs */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                <Typography variant="h6" fontWeight={700}>Recent Jobs</Typography>
                <Button size="small" onClick={() => navigate('/client/my-jobs')}>View All</Button>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {myJobs.slice(0, 4).map(job => (
                  <Box key={job.id} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' }, cursor: 'pointer' }}
                    onClick={() => navigate('/client/my-jobs')}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>{job.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{job.category} · {formatDate(job.posted)}</Typography>
                      </Box>
                      <StatusBadge status={job.status} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                      {job.skills.slice(0, 3).map(s => <Chip key={s} label={s} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />)}
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                        {job.proposals} proposals · {formatCurrency(job.budget.min)}–{formatCurrency(job.budget.max)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Proposals + Wallet */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2.5} direction="column">
            {/* Wallet summary */}
            <Grid item>
              <Card sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' }}>
                <CardContent>
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>Wallet Balance</Typography>
                  <Typography variant="h4" fontWeight={800} my={0.5}>{formatCurrency(clientStats.totalSpent - 40400)}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.75 }}>
                    {formatCurrency(clientStats.pendingPayments)} pending release
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Button size="small" variant="contained" sx={{ bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, color: '#fff', mr: 1 }}
                      onClick={() => navigate('/client/wallet')}>
                      Wallet
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Top proposals */}
            <Grid item>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" fontWeight={700}>New Proposals</Typography>
                    <Button size="small" onClick={() => navigate('/client/all-proposals')}>All</Button>
                  </Box>
                  {allProposals.slice(0, 3).map(p => (
                    <Box key={p.id} sx={{ display: 'flex', gap: 1.5, mb: 2, alignItems: 'flex-start' }}>
                      <Avatar src={p.developer.avatar} sx={{ width: 36, height: 36 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>{p.developer.name}</Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>{p.jobTitle}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Typography variant="caption" color="primary.main" fontWeight={700}>{formatCurrency(p.bidAmount)}</Typography>
                          <StatusBadge status={p.status} />
                        </Box>
                      </Box>
                    </Box>
                  ))}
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
