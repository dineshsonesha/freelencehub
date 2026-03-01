import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Divider, Avatar, Chip,
} from '@mui/material';
import StatCard from '../../shared/components/StatCard';
import StatusBadge from '../../shared/components/StatusBadge';
import {
  platformStats, revenueChart, userGrowthChart,
  commissions, disputes, systemAlerts,
} from '../../data/admin.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import GavelIcon from '@mui/icons-material/Gavel';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const alertIcon = type => ({
  success: <CheckCircleOutlineIcon fontSize="small" sx={{ color: 'success.main' }} />,
  error:   <ErrorOutlineIcon     fontSize="small" sx={{ color: 'error.main' }}   />,
  warning: <WarningAmberIcon     fontSize="small" sx={{ color: 'warning.main' }} />,
  info:    <InfoOutlinedIcon     fontSize="small" sx={{ color: 'info.main' }}    />,
}[type] ?? <InfoOutlinedIcon fontSize="small" sx={{ color: 'info.main' }} />);

const alertBg = { success: '#f0fdf4', error: '#fef2f2', warning: '#fffbeb', info: '#eff6ff' };

const AdminDashboard = () => (
  <Box>
    {/* Welcome Banner */}
    <Box sx={{ mb: 3, p: { xs: 2.5, md: 3 }, borderRadius: 3, background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
      <Box>
        <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 2, fontSize: 11 }}>Admin Center</Typography>
        <Typography variant="h5" fontWeight={800} mt={0.25}>Platform Overview</Typography>
        <Typography variant="body2" sx={{ opacity: 0.82, mt: 0.5 }}>
          {platformStats.totalUsers.toLocaleString()} users · {platformStats.activeJobs} active jobs · {platformStats.disputes} open disputes
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        {[
          { label: 'This Month',     value: formatCurrency(platformStats.monthlyRevenue)   },
          { label: 'Commission',     value: formatCurrency(platformStats.monthlyCommission) },
          { label: 'Avg Resolution', value: platformStats.avgResolutionTime                },
        ].map(({ label, value }) => (
          <Box key={label} sx={{ textAlign: 'center', px: 2, py: 1, bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 2 }}>
            <Typography variant="subtitle1" fontWeight={800}>{value}</Typography>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>

    {/* Stat Cards */}
    <Grid container spacing={2.5} mb={3}>
      {[
        { title: 'Total Users',     value: platformStats.totalUsers.toLocaleString(),      icon: PeopleIcon,         color: '#6366f1', trend: 'up',   trendValue: '+18%', subtitle: `${platformStats.activeClients} clients · ${platformStats.activeDevelopers} devs` },
        { title: 'Monthly Revenue', value: formatCurrency(platformStats.monthlyRevenue),   icon: AccountBalanceIcon, color: '#f59e0b', trend: 'up',   trendValue: '+14%', subtitle: `Total: ${formatCurrency(platformStats.totalRevenue)}` },
        { title: 'Active Jobs',     value: platformStats.activeJobs,                       icon: WorkIcon,           color: '#10b981', trend: 'up',   trendValue: '+7%',  subtitle: `${platformStats.completedJobs.toLocaleString()} completed` },
        { title: 'Open Disputes',   value: platformStats.disputes,                         icon: GavelIcon,          color: '#ef4444', trend: 'down', trendValue: '-3',   subtitle: `${platformStats.resolvedDisputes} resolved · avg ${platformStats.avgResolutionTime}` },
      ].map(s => (
        <Grid item xs={12} sm={6} md={3} key={s.title}><StatCard {...s} /></Grid>
      ))}
    </Grid>

    {/* Charts */}
    <Grid container spacing={2.5} mb={3}>
      <Grid item xs={12} md={7}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>Revenue & Commission</Typography>
                <Typography variant="caption" color="text.secondary">Last 6 months trend</Typography>
              </Box>
              <Chip icon={<TrendingUpIcon fontSize="small" />} label="+14% MoM" color="success" size="small" variant="outlined" sx={{ fontWeight: 700 }} />
            </Box>
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={revenueChart} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}   />
                  </linearGradient>
                  <linearGradient id="comGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={v => formatCurrency(v)} />
                <Legend />
                <Area type="monotone" dataKey="revenue"    name="Revenue"    stroke="#f59e0b" strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
                <Area type="monotone" dataKey="commission" name="Commission" stroke="#6366f1" strokeWidth={2}   fill="url(#comGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={5}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>User Growth</Typography>
            <Typography variant="caption" color="text.secondary">Clients vs Developers over 6 months</Typography>
            <Box mt={2}>
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={userGrowthChart} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="clients"    name="Clients"    stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="developers" name="Developers" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>

    {/* Bottom Row */}
    <Grid container spacing={2.5}>
      <Grid item xs={12} md={4}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} mb={2}>Latest Commissions</Typography>
            {commissions.map((c, i) => (
              <React.Fragment key={c.id}>
                {i > 0 && <Divider />}
                <Box sx={{ py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: '#fef9ee', color: '#d97706', fontWeight: 700, fontSize: 12 }}>{c.rate}</Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{c.job}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.developer}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography variant="body2" fontWeight={700} color="success.main">+{formatCurrency(c.commission)}</Typography>
                    <StatusBadge status={c.status} />
                  </Box>
                </Box>
              </React.Fragment>
            ))}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Active Disputes</Typography>
              <Chip label={disputes.length} size="small" color="error" sx={{ fontWeight: 700, height: 20, fontSize: 11 }} />
            </Box>
            {disputes.map((d, i) => (
              <React.Fragment key={d.id}>
                {i > 0 && <Divider />}
                <Box sx={{ py: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="body2" fontWeight={600} sx={{ flex: 1, mr: 1, lineHeight: 1.4 }}>{d.title}</Typography>
                    <Typography variant="caption" fontWeight={700} color="error.main" sx={{ flexShrink: 0 }}>{formatCurrency(d.amount)}</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">{d.client} vs {d.developer}</Typography>
                  <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75 }}>
                    <StatusBadge status={d.status} />
                    <Chip label={d.priority} size="small" variant="outlined" color={d.priority === 'high' ? 'error' : d.priority === 'medium' ? 'warning' : 'default'} sx={{ height: 18, fontSize: 10, fontWeight: 700 }} />
                  </Box>
                </Box>
              </React.Fragment>
            ))}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <NotificationsActiveIcon color="warning" fontSize="small" />
              <Typography variant="h6" fontWeight={700}>System Alerts</Typography>
              <Chip label={systemAlerts.length} size="small" color="warning" sx={{ ml: 'auto', fontWeight: 700, height: 20, fontSize: 11 }} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {systemAlerts.map(a => (
                <Box key={a.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, p: 1.5, bgcolor: alertBg[a.type] ?? '#eff6ff', borderRadius: 2 }}>
                  <Box sx={{ mt: 0.1, flexShrink: 0 }}>{alertIcon(a.type)}</Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.4 }}>{a.message}</Typography>
                    <Typography variant="caption" color="text.secondary">{a.time}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Box>
);

export default AdminDashboard;
