import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Avatar, Chip, Button,
  Grid, Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import StatusBadge from '../../shared/components/StatusBadge';
import SearchBar from '../../shared/components/SearchBar';
import { allProposals } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const AllProposals = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = allProposals.filter(p => {
    const m = p.developer.name.toLowerCase().includes(search.toLowerCase()) ||
      p.jobTitle.toLowerCase().includes(search.toLowerCase());
    const s = statusFilter === 'all' || p.status === statusFilter;
    return m && s;
  });

  return (
    <Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: '12px !important' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search by developer or job..." sx={{ flex: 1, minWidth: 220 }} />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Status">
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="shortlisted">Shortlisted</MenuItem>
                <MenuItem value="hired">Hired</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {filtered.map(p => (
          <Grid item xs={12} md={6} key={p.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Avatar src={p.developer.avatar} sx={{ width: 48, height: 48 }} />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography fontWeight={700}>{p.developer.name}</Typography>
                        <Typography variant="caption" color="text.secondary">⭐ {p.developer.rating} · {p.developer.completedJobs} jobs</Typography>
                      </Box>
                      <StatusBadge status={p.status} />
                    </Box>
                    <Typography variant="caption" color="primary.main">For: {p.jobTitle}</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                  {p.developer.skills.map(s => <Chip key={s} label={s} size="small" variant="outlined" sx={{ fontSize: 10 }} />)}
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontStyle: 'italic', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  "{p.coverLetter}"
                </Typography>

                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="primary.main" fontWeight={700}>{formatCurrency(p.bidAmount)}</Typography>
                    <Typography variant="caption" color="text.secondary">{p.duration} · {formatDate(p.submittedAt)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button size="small" variant="outlined">Message</Button>
                    {p.status === 'pending' && <Button size="small" variant="contained">Shortlist</Button>}
                    {p.status === 'shortlisted' && <Button size="small" variant="contained" color="success">Hire</Button>}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default AllProposals;
