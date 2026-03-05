import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Divider, Avatar,
  Chip, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, LinearProgress, Stack, CircularProgress, Paper,
} from '@mui/material';
import {
  usersApi, tasksApi, walletApi, disputesApi,
} from '../../lib/api';
import { formatCurrency, formatCompact } from '../../utils/formatCurrency';
import PeopleIcon         from '@mui/icons-material/People';
import WorkIcon           from '@mui/icons-material/Work';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import GavelIcon          from '@mui/icons-material/Gavel';
import TrendingUpIcon     from '@mui/icons-material/TrendingUp';
import StarIcon           from '@mui/icons-material/Star';
import EmojiEventsIcon    from '@mui/icons-material/EmojiEvents';
import VerifiedUserIcon   from '@mui/icons-material/VerifiedUser';
import ArrowUpwardIcon    from '@mui/icons-material/ArrowUpward';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  Legend, ResponsiveContainer,
} from 'recharts';

// --- Helpers ---
const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };

const getLast6Months = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { label: d.toLocaleString('en', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() };
  });
};

const groupByMonth = (items, getDate, months) => {
  const map = {};
  months.forEach(m => { map[`${m.year}-${m.month}`] = 0; });
  items.forEach(item => {
    const d = new Date(getDate(item));
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in map) map[key] += 1;
  });
  return months.map(m => ({ label: m.label, value: map[`${m.year}-${m.month}`] }));
};

const sumByMonth = (txns, type, months) => {
  const map = {};
  months.forEach(m => { map[`${m.year}-${m.month}`] = 0; });
  txns.filter(t => t.type === type).forEach(t => {
    const d = new Date(t.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in map) map[key] += t.amount || 0;
  });
  return months.map(m => ({ label: m.label, value: map[`${m.year}-${m.month}`] }));
};

// --- Stat Card Mini Component ---
function KpiCard({ title, value, subtitle, icon: Icon, color, accent }) {
  return (
    <Card sx={{
      height: '100%', position: 'relative', overflow: 'hidden',
      boxShadow: '0 1px 8px rgba(0,0,0,0.07)',
      transition: 'box-shadow 0.2s, transform 0.2s',
      '&:hover': { boxShadow: '0 6px 24px rgba(0,0,0,0.11)', transform: 'translateY(-2px)' },
    }}>
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${color}, ${accent || color}88)`,
        borderRadius: '4px 4px 0 0',
      }} />
      <CardContent sx={{ pt: 2.5, pb: '20px !important' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600} fontSize={12} textTransform="uppercase" letterSpacing={0.5} mb={0.75}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={800} letterSpacing={-1} lineHeight={1}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" mt={1} display="block" fontSize={11}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{
            width: 44, height: 44, borderRadius: '12px', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: `${color}18`,
          }}>
            <Icon sx={{ fontSize: 22, color }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// --- Badge ---
function Badge({ status }) {
  const map = {
    active:       { label: 'Active',       color: '#10b981', bg: '#d1fae5' },
    inactive:     { label: 'Inactive',     color: '#94a3b8', bg: '#f1f5f9' },
    collected:    { label: 'Collected',    color: '#6366f1', bg: '#e0e7ff' },
    'under-review': { label: 'In Review',  color: '#f59e0b', bg: '#fef3c7' },
    open:         { label: 'Open',         color: '#ef4444', bg: '#fee2e2' },
  };
  const s = map[status?.toLowerCase()] || map.active;
  return (
    <Box component="span" sx={{
      display: 'inline-block', px: 1, py: 0.25, borderRadius: '5px',
      bgcolor: s.bg, color: s.color, fontSize: 10, fontWeight: 700, letterSpacing: 0.4,
    }}>
      {s.label}
    </Box>
  );
}

// --- Component ---
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      usersApi.getAll(),
      tasksApi.getAll(),
      walletApi.getAllTransactions(),
      disputesApi.getAll(),
    ])
      .then(([uRes, tRes, txRes, dRes]) => setData({
        users:    uRes.data  || [],
        tasks:    tRes.data  || [],
        txns:     txRes.data || [],
        disputes: dRes.data  || [],
      }))
      .catch(err => setError(err.message));
  }, []);

  if (error) return (
    <Box sx={{ p: 4, textAlign: 'center' }}>
      <Typography color="error" fontWeight={600}>{error}</Typography>
      <Typography variant="caption" color="text.secondary">Could not load dashboard data.</Typography>
    </Box>
  );

  if (!data) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <CircularProgress size={36} />
    </Box>
  );

  const { users, tasks, txns, disputes } = data;
  const months = getLast6Months();
  const now    = new Date();

  // Derived
  const clients        = users.filter(u => u.role === 'CLIENT');
  const devs           = users.filter(u => u.role === 'DEVELOPER');
  const activeTasks    = tasks.filter(t => ['OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED'].includes(t.status));
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED');

  const commissionTxns = txns.filter(t => t.type === 'CREDIT_PLATFORM');
  const totalRevenue   = commissionTxns.reduce((s, t) => s + (t.amount || 0), 0);
  const monthlyRevenue = commissionTxns
    .filter(t => { const d = new Date(t.createdAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); })
    .reduce((s, t) => s + (t.amount || 0), 0);

  const escrowTxns    = txns.filter(t => t.type === 'ESCROW_HOLD');
  const escrowVolume  = escrowTxns.reduce((s, t) => s + (t.amount || 0), 0);
  const monthlyEscrow = escrowTxns
    .filter(t => { const d = new Date(t.createdAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); })
    .reduce((s, t) => s + (t.amount || 0), 0);

  const resolvedCount = completedTasks.length;

  // Charts
  const escrowByMonth     = sumByMonth(txns, 'ESCROW_HOLD', months);
  const commissionByMonth = sumByMonth(txns, 'CREDIT_PLATFORM', months);
  const revenueChart = months.map((m, i) => ({
    month:      m.label,
    revenue:    escrowByMonth[i].value,
    commission: commissionByMonth[i].value,
  }));

  const clientGrowth    = groupByMonth(clients, u => u.createdAt, months);
  const devGrowth       = groupByMonth(devs,    u => u.createdAt, months);
  const userGrowthChart = months.map((m, i) => ({
    month:      m.label,
    clients:    clientGrowth[i].value,
    developers: devGrowth[i].value,
  }));

  // Latest commissions
  const latestCommissions = [...commissionTxns]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map(tx => {
      const task  = tasks.find(t => t._id === (tx.referenceId?._id || tx.referenceId));
      const devId = task?.developerId?._id || task?.developerId;
      const dev   = users.find(u => u._id === devId);
      const date  = new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' });
      return { id: tx._id, job: task?.title || 'Commission', developer: dev?.name || 'Unknown', commission: tx.amount, date };
    });

  // Top developers
  const devEarnings = {};
  txns.filter(t => t.type === 'CREDIT_DEVELOPER').forEach(t => {
    const uid = t.toUserId?._id || t.toUserId;
    if (!uid) return;
    devEarnings[uid] = (devEarnings[uid] || 0) + (t.amount || 0);
  });
  const topDevelopers = Object.entries(devEarnings)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([uid, earnings]) => {
      const dev  = users.find(u => u._id === uid);
      const jobs = completedTasks.filter(t => (t.developerId?._id || t.developerId) === uid).length;
      return { id: uid, name: dev?.name || 'Unknown', avatar: dev?.avatar || '', earnings, jobs };
    });

  // Recent sign-ups
  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map(u => ({
      id: u._id, name: u.name, email: u.email, avatar: u.avatar || '',
      role: u.role, status: u.status || 'active',
      joined: new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }),
    }));

  // Enriched disputes
  const enrichedDisputes = disputes.slice(0, 4).map(d => {
    const amt = d.acceptedBidAmount || d.budget || 0;
    const priority = amt >= 15000 ? 'high' : amt >= 7000 ? 'medium' : 'low';
    const daysOpen = Math.max(1, Math.floor((Date.now() - new Date(d.updatedAt || d.createdAt)) / 86400000));
    return { id: d._id, title: d.title, client: d.clientId?.name || 'Client', developer: d.developerId?.name || 'Developer', amount: amt, priority, daysOpen };
  });

  const tooltipStyle = { borderRadius: 10, fontSize: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' };
  const MEDALS = ['#f59e0b', '#94a3b8', '#cd7f32'];

  return (
    <Box sx={{ pb: 6, width: '100%' }}>

      {/* ── Welcome Banner ─────────────────────────────────────────── */}
      <Box sx={{
        mb: 3.5,
        p: { xs: 2.5, md: 3.5 },
        borderRadius: 3,
        background: 'linear-gradient(135deg, #3730a3 0%, #4f46e5 45%, #7c3aed 100%)',
        color: '#fff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        boxShadow: '0 8px 32px rgba(79,70,229,0.32)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* decorative circles */}
        <Box sx={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.05)' }} />
        <Box sx={{ position: 'absolute', bottom: -30, right: 120, width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.04)' }} />

        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
            <VerifiedUserIcon sx={{ fontSize: 15, opacity: 0.8 }} />
            <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 2.5, fontSize: 10, lineHeight: 1 }}>
              Admin Control Center
            </Typography>
          </Box>
          <Typography variant="h5" fontWeight={800} letterSpacing={-0.5} mb={0.5}>
            Platform Overview
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.75, fontSize: 13 }}>
            {users.length.toLocaleString()} users &nbsp;&middot;&nbsp;
            {activeTasks.length} active jobs &nbsp;&middot;&nbsp;
            {disputes.length} open disputes
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', position: 'relative' }}>
          {[
            { label: 'Revenue MTD',    value: formatCompact(monthlyRevenue), dot: '#fbbf24' },
            { label: 'Escrow MTD',     value: formatCompact(monthlyEscrow),  dot: '#a5b4fc' },
            { label: 'Total Revenue',  value: formatCompact(totalRevenue),   dot: '#6ee7b7' },
            { label: 'Completed Jobs', value: completedTasks.length,         dot: '#f9a8d4' },
          ].map(({ label, value, dot }) => (
            <Box key={label} sx={{
              px: 2, py: 1.5,
              bgcolor: 'rgba(255,255,255,0.12)', borderRadius: 2.5,
              backdropFilter: 'blur(8px)', minWidth: 90,
              border: '1px solid rgba(255,255,255,0.15)',
              transition: 'background 0.2s',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mb: 0.4 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: dot, flexShrink: 0 }} />
                <Typography variant="caption" sx={{ opacity: 0.75, fontSize: 10 }}>{label}</Typography>
              </Box>
              <Typography variant="subtitle2" fontWeight={800} fontSize={16} lineHeight={1}>{value}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── KPI Cards ────────────────────────────────────────────────── */}
      <Grid container spacing={2} sx={{ mb: 3.5 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard title="Total Users"       value={users.length.toLocaleString()}     icon={PeopleIcon}         color="#6366f1" accent="#818cf8" subtitle={`${clients.length} clients · ${devs.length} developers`} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard title="Platform Revenue"  value={formatCompact(totalRevenue)}        icon={AccountBalanceIcon} color="#f59e0b" accent="#fbbf24" subtitle="Commissions earned all-time" />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard title="Active Jobs"       value={activeTasks.length}                 icon={WorkIcon}           color="#10b981" accent="#34d399" subtitle={`${resolvedCount.toLocaleString()} completed`} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard title="Open Disputes"     value={disputes.length}                    icon={GavelIcon}          color="#ef4444" accent="#f87171" subtitle={`${resolvedCount} tasks completed`} />
        </Grid>
      </Grid>

      {/* ── Charts Row ───────────────────────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent sx={{ pb: '16px !important' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>Escrow Volume & Commission</Typography>
                  <Typography variant="caption" color="text.secondary">Last 6 months · INR</Typography>
                </Box>
                <Chip icon={<TrendingUpIcon fontSize="small" />} label="Live" color="success" size="small" variant="outlined"
                  sx={{ fontWeight: 700, borderRadius: '8px' }} />
              </Box>
              <Box sx={{ display: 'flex', gap: 3, mb: 2.5 }}>
                {[
                  { label: 'Total Escrow',    val: formatCompact(escrowVolume),   color: '#f59e0b' },
                  { label: 'Escrow (MTD)',     val: formatCompact(monthlyEscrow),  color: '#fbbf24' },
                  { label: 'Commission (MTD)', val: formatCompact(monthlyRevenue), color: '#6366f1' },
                ].map(k => (
                  <Box key={k.label}>
                    <Typography variant="caption" color="text.secondary" display="block">{k.label}</Typography>
                    <Typography variant="body1" fontWeight={800} sx={{ color: k.color }}>{k.val}</Typography>
                  </Box>
                ))}
              </Box>
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={revenueChart} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rvGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}    />
                    </linearGradient>
                    <linearGradient id="cmGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `\u20B9${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                  <ReTooltip formatter={v => [formatCurrency(v)]} contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="revenue"    name="Escrow Volume" stroke="#f59e0b" strokeWidth={2.5} fill="url(#rvGrad2)" dot={false} activeDot={{ r: 5 }} />
                  <Area type="monotone" dataKey="commission" name="Commission"    stroke="#6366f1" strokeWidth={2}   fill="url(#cmGrad2)" dot={false} activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent sx={{ pb: '16px !important' }}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>New User Growth</Typography>
                <Typography variant="caption" color="text.secondary">Clients vs Developers · 6 months</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
                {[
                  { label: 'Total Clients',    val: clients.length.toLocaleString(), color: '#10b981' },
                  { label: 'Total Developers', val: devs.length.toLocaleString(),    color: '#6366f1' },
                  { label: 'All Users',        val: users.length.toLocaleString(),   color: '#0ea5e9' },
                ].map(k => (
                  <Box key={k.label}>
                    <Typography variant="caption" color="text.secondary" display="block">{k.label}</Typography>
                    <Typography variant="body1" fontWeight={800} sx={{ color: k.color }}>{k.val}</Typography>
                  </Box>
                ))}
              </Box>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={userGrowthChart} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <ReTooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="clients"    name="New Clients"    stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: '#10b981' }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="developers" name="New Developers" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3, fill: '#6366f1' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Latest Commissions + Active Disputes ─────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>Latest Commissions</Typography>
                  <Typography variant="caption" color="text.secondary">Most recent platform earnings</Typography>
                </Box>
                <Chip label={`${commissionTxns.length} total`} size="small" variant="outlined" sx={{ fontSize: 11, fontWeight: 600, borderRadius: '7px' }} />
              </Box>
              {latestCommissions.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No commission records yet</Typography>
              ) : latestCommissions.map((c, i) => (
                <React.Fragment key={c.id}>
                  {i > 0 && <Divider />}
                  <Box sx={{ py: 1.75, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: '#fef3c7', color: '#d97706', fontWeight: 800, fontSize: 11 }}>
                      10%
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{c.job}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.developer} &middot; {c.date}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography variant="body2" fontWeight={700} color="success.main">+{formatCompact(c.commission)}</Typography>
                      <Badge status="collected" />
                    </Box>
                  </Box>
                </React.Fragment>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>Active Disputes</Typography>
                  <Typography variant="caption" color="text.secondary">Requires admin attention</Typography>
                </Box>
                <Chip label={disputes.length} size="small" color="error" sx={{ fontWeight: 700, height: 22, fontSize: 11, borderRadius: '7px' }} />
              </Box>
              {enrichedDisputes.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No active disputes 🎉</Typography>
              ) : enrichedDisputes.map((d, i) => (
                <React.Fragment key={d.id}>
                  {i > 0 && <Divider />}
                  <Box sx={{ py: 1.75 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600} sx={{ flex: 1, mr: 1, lineHeight: 1.4 }}>{d.title}</Typography>
                      <Typography variant="caption" fontWeight={800} color="error.main" sx={{ flexShrink: 0, fontSize: 13 }}>
                        {formatCompact(d.amount)}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
                      {d.client} <Box component="span" sx={{ color: 'text.disabled', mx: 0.5 }}>vs</Box> {d.developer}
                      &nbsp;&middot;&nbsp;
                      <Box component="span" sx={{ color: d.daysOpen >= 5 ? 'error.main' : 'warning.main', fontWeight: 600 }}>
                        {d.daysOpen}d open
                      </Box>
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                      <Badge status="under-review" />
                      <Box sx={{
                        fontSize: 10, fontWeight: 700, px: 1, py: 0.25, borderRadius: '5px',
                        bgcolor: `${PRIORITY_COLOR[d.priority]}18`, color: PRIORITY_COLOR[d.priority],
                        border: `1px solid ${PRIORITY_COLOR[d.priority]}40`,
                        textTransform: 'uppercase', letterSpacing: 0.5,
                      }}>
                        {d.priority}
                      </Box>
                    </Box>
                  </Box>
                </React.Fragment>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Recent Users + Top Developers ────────────────────────────── */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent sx={{ pb: '0 !important' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>Recent Sign-ups</Typography>
                  <Typography variant="caption" color="text.secondary">Latest users joining the platform</Typography>
                </Box>
                <Chip label={`${users.length} total`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600, fontSize: 11, borderRadius: '7px' }} />
              </Box>
            </CardContent>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, fontSize: 11, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, bgcolor: 'grey.50', py: 1.25, borderBottom: '1px solid', borderColor: 'divider' } }}>
                    <TableCell>User</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Joined</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentUsers.map(u => (
                    <TableRow key={u.id} hover sx={{ '&:last-child td': { borderBottom: 0 }, cursor: 'default' }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Avatar src={u.avatar} sx={{ width: 32, height: 32, fontSize: 13, bgcolor: u.role === 'DEVELOPER' ? '#ede9fe' : '#d1fae5', color: u.role === 'DEVELOPER' ? '#7c3aed' : '#065f46' }}>
                            {u.name?.[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600} lineHeight={1.3}>{u.name}</Typography>
                            <Typography variant="caption" color="text.secondary" fontSize={11}>{u.email}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{
                          display: 'inline-block', px: 1, py: 0.25, borderRadius: '5px', fontSize: 10, fontWeight: 700,
                          bgcolor: u.role === 'DEVELOPER' ? 'rgba(99,102,241,0.10)' : 'rgba(16,185,129,0.10)',
                          color:   u.role === 'DEVELOPER' ? '#6366f1' : '#059669',
                        }}>
                          {u.role}
                        </Box>
                      </TableCell>
                      <TableCell><Badge status={u.status?.toLowerCase() || 'active'} /></TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">{u.joined}</Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                <EmojiEventsIcon sx={{ color: '#f59e0b', fontSize: 22 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" fontWeight={700} letterSpacing={-0.3}>Top Developers</Typography>
                  <Typography variant="caption" color="text.secondary">Ranked by total earnings</Typography>
                </Box>
              </Box>
              {topDevelopers.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No payout data yet</Typography>
              ) : (
                <Stack spacing={2}>
                  {topDevelopers.map((dev, idx) => {
                    const maxEarnings = topDevelopers[0].earnings;
                    const barColor = idx === 0 ? '#f59e0b' : idx === 1 ? '#6366f1' : idx === 2 ? '#10b981' : '#94a3b8';
                    return (
                      <Box key={dev.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.75 }}>
                          <Box sx={{
                            width: 24, height: 24, borderRadius: '6px', flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            bgcolor: idx < 3 ? `${MEDALS[idx]}18` : 'grey.100',
                            color: idx < 3 ? MEDALS[idx] : '#94a3b8',
                            fontSize: 11, fontWeight: 800,
                          }}>
                            {idx < 3
                              ? <StarIcon sx={{ fontSize: 13, color: MEDALS[idx] }} />
                              : idx + 1}
                          </Box>
                          <Avatar src={dev.avatar} sx={{ width: 32, height: 32, bgcolor: '#ede9fe', color: '#7c3aed', fontSize: 13 }}>{dev.name?.[0]}</Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <Typography variant="body2" fontWeight={600} noWrap>{dev.name}</Typography>
                              <Typography variant="caption" fontWeight={800} color="success.main" sx={{ flexShrink: 0, ml: 1 }}>
                                {formatCompact(dev.earnings)}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" fontSize={10}>
                              {dev.jobs} completed job{dev.jobs !== 1 ? 's' : ''}
                            </Typography>
                          </Box>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={maxEarnings > 0 ? (dev.earnings / maxEarnings) * 100 : 0}
                          sx={{
                            height: 5, borderRadius: 4, bgcolor: 'grey.100',
                            '& .MuiLinearProgress-bar': { bgcolor: barColor, borderRadius: 4 },
                          }}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

    </Box>
  );
}