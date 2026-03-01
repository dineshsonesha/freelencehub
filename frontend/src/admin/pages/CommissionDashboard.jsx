import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Divider, Chip, Avatar,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton,
  TextField, InputAdornment, Select, MenuItem, FormControl, InputLabel,
} from '@mui/material';
import StatCard from '../../shared/components/StatCard';
import StatusBadge from '../../shared/components/StatusBadge';
import { platformStats, commissions, revenueChart } from '../../data/admin.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const PIE_COLORS = ['#10b981', '#f59e0b'];

const CommissionDashboard = () => {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const collected = commissions.filter(c => c.status === 'collected');
  const pending   = commissions.filter(c => c.status === 'pending');
  const totalCollected = collected.reduce((s, c) => s + c.commission, 0);
  const totalPending   = pending.reduce((s, c) => s + c.commission, 0);
  const pieData = [
    { name: 'Collected', value: totalCollected },
    { name: 'Pending',   value: totalPending   },
  ];

  const filtered = commissions.filter(c =>
    (statusFilter === 'All' || c.status === statusFilter) &&
    (c.job.toLowerCase().includes(search.toLowerCase()) ||
     c.developer.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <Box>
      {/* Header Banner */}
      <Box sx={{ mb: 3, p: { xs: 2.5, md: 3 }, borderRadius: 3, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="overline" sx={{ opacity: 0.82, letterSpacing: 2, fontSize: 11 }}>Platform Revenue</Typography>
          <Typography variant="h4" fontWeight={800}>{formatCurrency(platformStats.totalCommission)}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
            Total commissions earned all time Â· {formatCurrency(platformStats.monthlyCommission)}/month
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {[
            { label: 'Collected', value: formatCurrency(totalCollected) },
            { label: 'Pending',   value: formatCurrency(totalPending)   },
          ].map(({ label, value }) => (
            <Box key={label} sx={{ textAlign: 'center', px: 2, py: 1, bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 2 }}>
              <Typography variant="subtitle1" fontWeight={800}>{value}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} mb={3}>
        {[
          { title: 'Monthly Commission', value: formatCurrency(platformStats.monthlyCommission), icon: MonetizationOnIcon, color: '#f59e0b', trend: 'up',    trendValue: '+11%' },
          { title: 'Total Commission',   value: formatCurrency(platformStats.totalCommission),   icon: AccountBalanceIcon, color: '#6366f1', subtitle: 'All time' },
          { title: 'Collected',          value: formatCurrency(totalCollected),                  icon: CheckCircleIcon,    color: '#10b981', subtitle: `${collected.length} transactions` },
          { title: 'Pending',            value: formatCurrency(totalPending),                    icon: HourglassEmptyIcon, color: '#f97316', subtitle: `${pending.length} transactions` },
        ].map(s => (
          <Grid item xs={12} sm={6} md={3} key={s.title}><StatCard {...s} /></Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>Revenue vs Commission</Typography>
              <Typography variant="caption" color="text.secondary">Monthly comparison â€” last 6 months</Typography>
              <Box mt={2}>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={revenueChart} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={v => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="revenue"    name="Revenue"    fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="commission" name="Commission" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>Commission Status</Typography>
              <Typography variant="caption" color="text.secondary">Collected vs Pending</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                    </Pie>
                    <Tooltip formatter={v => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Divider sx={{ my: 1.5 }} />
              {pieData.map((d, i) => (
                <Box key={d.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.75 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: PIE_COLORS[i] }} />
                    <Typography variant="body2">{d.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={700}>{formatCurrency(d.value)}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Commissions Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>All Commissions</Typography>
              <Typography variant="caption" color="text.secondary">{filtered.length} records</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <TextField
                size="small" placeholder="Search job or developerâ€¦" value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                sx={{ width: 220 }}
              />
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>Status</InputLabel>
                <Select value={statusFilter} label="Status" onChange={e => setStatusFilter(e.target.value)}>
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="collected">Collected</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'action.hover', py: 1.5 } }}>
                  <TableCell>Job</TableCell>
                  <TableCell>Developer</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell align="right">Total Value</TableCell>
                  <TableCell align="center">Rate</TableCell>
                  <TableCell align="right">Commission</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map(c => (
                  <TableRow
                    key={c.id} hover
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    onClick={() => setSelected(c)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} sx={{ maxWidth: 180 }} noWrap>{c.job}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 26, height: 26, fontSize: 12, bgcolor: '#6366f120', color: '#6366f1', fontWeight: 700 }}>{c.developer[0]}</Avatar>
                        <Typography variant="body2">{c.developer}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2">{c.client}</Typography></TableCell>
                    <TableCell align="right"><Typography variant="body2" fontWeight={600}>{formatCurrency(c.totalAmount)}</Typography></TableCell>
                    <TableCell align="center">
                      <Chip label={c.rate} size="small" sx={{ bgcolor: '#fef3c7', color: '#92400e', fontWeight: 700, fontSize: 11, height: 20 }} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={700} color="success.main">+{formatCurrency(c.commission)}</Typography>
                    </TableCell>
                    <TableCell><Typography variant="caption" color="text.secondary">{c.date}</Typography></TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        {selected && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
              Commission Detail
              <IconButton size="small" onClick={() => setSelected(null)}><CloseIcon fontSize="small" /></IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                  <Typography variant="caption" color="text.secondary">Job</Typography>
                  <Typography variant="subtitle1" fontWeight={700}>{selected.job}</Typography>
                </Box>
                {[['Developer', selected.developer], ['Client', selected.client], ['Date', selected.date], ['Rate', selected.rate]].map(([k, v]) => (
                  <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">{k}</Typography>
                    <Typography variant="body2" fontWeight={600}>{v}</Typography>
                  </Box>
                ))}
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Total Job Value</Typography>
                  <Typography variant="body1" fontWeight={700}>{formatCurrency(selected.totalAmount)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f0fdf4', p: 1.5, borderRadius: 2 }}>
                  <Typography variant="body2" color="success.dark" fontWeight={600}>Platform Commission</Typography>
                  <Typography variant="h6" fontWeight={800} color="success.main">+{formatCurrency(selected.commission)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Chip label={selected.status} color={selected.status === 'collected' ? 'success' : 'warning'} sx={{ textTransform: 'capitalize', fontWeight: 700 }} />
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="contained" onClick={() => setSelected(null)} fullWidth>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default CommissionDashboard;
