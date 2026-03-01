import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Chip, Divider, Grid,
  Avatar, FormControl, InputLabel, Select, MenuItem, TextField, InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GavelIcon from '@mui/icons-material/Gavel';
import StatusBadge from '../../shared/components/StatusBadge';
import { disputes } from '../../data/admin.mock';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

const DisputeSummary = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [allDisputes, setAllDisputes] = useState(disputes);

  const resolve = (id) => setAllDisputes(ds => ds.map(d => d.id === id ? { ...d, status: 'resolved' } : d));

  const statuses = ['All', ...new Set(disputes.map(d => d.status))];
  const filtered = allDisputes.filter(d =>
    (statusFilter === 'All' || d.status === statusFilter) &&
    d.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>

      <Grid container spacing={2} mb={3}>
        {[['Under Review', 'warning'], ['Resolved', 'success'], ['Open', 'error']].map(([s, c]) => (
          <Grid item xs={12} sm={4} key={s}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={800} color={`${c}.main`}>{allDisputes.filter(d => d.status === s.toLowerCase().replace(' ', '-')).length}</Typography>
                <Typography variant="body2" color="text.secondary">{s}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField fullWidth placeholder="Search by project…" value={search} onChange={e => setSearch(e.target.value)}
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

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filtered.map(d => (
          <Card key={d.id}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>{d.title}</Typography>
                  <Typography variant="caption" color="text.secondary">Reported {formatDate(d.created)} • Amount: {formatCurrency(d.amount)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Chip label={d.priority} size="small" color={d.priority === 'high' ? 'error' : d.priority === 'medium' ? 'warning' : 'default'} />
                  <StatusBadge status={d.status} />
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" mb={2}>{d.description}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 3, mb: 2, flexWrap: 'wrap' }}>
                {[['Developer', d.developer], ['Client', d.client]].map(([role, name]) => (
                  <Box key={role} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>{name[0]}</Avatar>
                    <Box><Typography variant="caption" color="text.secondary">{role}</Typography><Typography variant="body2" fontWeight={600}>{name}</Typography></Box>
                  </Box>
                ))}
              </Box>
              {d.status !== 'resolved' && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" size="small" startIcon={<GavelIcon />} onClick={() => resolve(d.id)}>Mark Resolved</Button>
                  <Button variant="outlined" size="small" color="error">Escalate</Button>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default DisputeSummary;
