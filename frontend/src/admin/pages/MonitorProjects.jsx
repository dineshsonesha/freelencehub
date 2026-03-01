import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, LinearProgress, Divider,
  Grid, Avatar, Button, InputAdornment, TextField, FormControl, InputLabel, Select, MenuItem,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import StatusBadge from '../../shared/components/StatusBadge';
import { monitoredProjects } from '../../data/admin.mock';
import { formatCurrency } from '../../utils/formatCurrency';

const MonitorProjects = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const statuses = ['All', ...new Set(monitoredProjects.map(p => p.status))];
  const filtered = monitoredProjects.filter(p =>
    (statusFilter === 'All' || p.status === statusFilter) &&
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField fullWidth placeholder="Search projects…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={statusFilter} label="Status" onChange={e => setStatusFilter(e.target.value)}>
                  {statuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {filtered.map(p => (
          <Grid item xs={12} md={6} key={p.id}>
            <Card
              onClick={() => setSelected(p)}
              sx={{ cursor: 'pointer', transition: 'all 0.2s ease', '&:hover': { boxShadow: 6, transform: 'translateY(-3px)', borderColor: 'primary.main' } }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box>
                    <Typography fontWeight={700}>{p.title}</Typography>
                    <Typography variant="caption" color="text.secondary">Deadline: {p.deadline}</Typography>
                  </Box>
                  <StatusBadge status={p.status} />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <LinearProgress variant="determinate" value={p.progress}
                    sx={{ flex: 1, height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { bgcolor: p.status === 'at-risk' ? 'warning.main' : p.status === 'overdue' ? 'error.main' : 'success.main' } }} />
                  <Typography variant="body2" fontWeight={700}>{p.progress}%</Typography>
                </Box>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    {[['Developer', p.developer], ['Client', p.client]].map(([role, name]) => (
                      <Box key={role}>
                        <Typography variant="caption" color="text.secondary">{role}</Typography>
                        <Typography variant="body2" fontWeight={600}>{name}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Typography fontWeight={700} color="success.main">{formatCurrency(p.budget)}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Project Detail Dialog */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        {selected && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography fontWeight={700} fontSize={17}>{selected.title}</Typography>
                <Typography variant="caption" color="text.secondary">Project ID: {selected.id}</Typography>
              </Box>
              <IconButton size="small" onClick={() => setSelected(null)}><CloseIcon fontSize="small" /></IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Progress */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" fontWeight={600}>Progress</Typography>
                    <Typography variant="body2" fontWeight={800} color="primary.main">{selected.progress}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={selected.progress}
                    sx={{ height: 10, borderRadius: 5, '& .MuiLinearProgress-bar': { bgcolor: selected.status === 'at-risk' ? 'warning.main' : selected.status === 'overdue' ? 'error.main' : 'success.main' } }} />
                </Box>
                {/* Status + Budget row */}
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Card variant="outlined" sx={{ flex: 1, p: 1.5, bgcolor: '#f8fff4', borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Box mt={0.5}><StatusBadge status={selected.status} /></Box>
                  </Card>
                  <Card variant="outlined" sx={{ flex: 1, p: 1.5, bgcolor: '#f0fdf4', borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary">Budget</Typography>
                    <Typography fontWeight={800} color="success.main" fontSize={18} mt={0.5}>{formatCurrency(selected.budget)}</Typography>
                  </Card>
                </Box>
                <Divider />
                {/* People */}
                <Grid container spacing={2}>
                  {[['Developer', selected.developer], ['Client', selected.client]].map(([role, name]) => (
                    <Grid item xs={6} key={role}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 38, height: 38, bgcolor: role === 'Developer' ? 'primary.light' : 'secondary.light', fontWeight: 700 }}>
                          {name[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="caption" color="text.secondary">{role}</Typography>
                          <Typography variant="body2" fontWeight={700}>{name}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
                {/* Deadline */}
                <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Deadline</Typography>
                  <Typography variant="body2" fontWeight={700}>{selected.deadline}</Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="outlined" color="error" sx={{ mr: 'auto' }}>Flag Project</Button>
              <Button variant="contained" onClick={() => setSelected(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default MonitorProjects;
