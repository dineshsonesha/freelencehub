import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Divider,
  InputAdornment, TextField, Select, MenuItem, FormControl, InputLabel, Grid,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import StatusBadge from '../../shared/components/StatusBadge';
import { myProposals } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const MyProposals = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const statuses = ['All', ...new Set(myProposals.map(p => p.status))];
  const filtered = myProposals.filter(p =>
    (status === 'All' || p.status === status) &&
    p.jobTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField fullWidth placeholder="Search proposals…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={status} label="Status" onChange={e => setStatus(e.target.value)}>
                  {statuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Typography variant="body2" color="text.secondary" mb={2}>{filtered.length} proposals</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filtered.map(p => (
          <Card key={p.id} sx={{ '&:hover': { boxShadow: 4 }, transition: 'box-shadow .2s' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>{p.jobTitle}</Typography>
                  <Typography variant="body2" color="text.secondary">Submitted {formatDate(p.submittedDate)}</Typography>
                </Box>
                <StatusBadge status={p.status} />
              </Box>
              <Typography variant="body2" mb={2} color="text.secondary">{p.coverLetter}</Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AttachMoneyIcon fontSize="small" color="success" />
                  <Typography fontWeight={700} color="success.main">{formatCurrency(p.bidAmount)}</Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">Duration: {p.deliveryTime}</Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default MyProposals;
