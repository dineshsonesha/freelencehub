import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Chip, Button,
  Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import { AddOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../shared/components/StatusBadge';
import EmptyState from '../../shared/components/EmptyState';
import SearchBar from '../../shared/components/SearchBar';
import { myJobs } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const MyJobs = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = myJobs.filter(j => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => navigate('/client/post-job')}>
          Post New Job
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: '12px !important' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search jobs..." sx={{ flex: 1, minWidth: 220 }} />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Status">
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="open">Open</MenuItem>
                <MenuItem value="in-progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No jobs found" subtitle="Try adjusting your filters or post a new job." action={() => navigate('/client/post-job')} actionLabel="Post a Job" />
      ) : (
        <Grid container spacing={2.5}>
          {filtered.map(job => (
            <Grid item xs={12} md={6} key={job.id}>
              <Card sx={{ height: '100%', '&:hover': { boxShadow: 3 } }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Box sx={{ flex: 1, pr: 1 }}>
                      <Typography variant="subtitle1" fontWeight={700} gutterBottom>{job.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{job.category} · Posted {formatDate(job.posted)}</Typography>
                    </Box>
                    <StatusBadge status={job.status} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {job.description}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                    {job.skills.slice(0, 4).map(s => <Chip key={s} label={s} size="small" variant="outlined" sx={{ fontSize: 10 }} />)}
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {formatCurrency(job.budget.min)} – {formatCurrency(job.budget.max)}
                        <Typography component="span" variant="caption" color="text.secondary"> / {job.budget.type}</Typography>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Deadline: {formatDate(job.deadline)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="h6" color="primary.main" fontWeight={700}>{job.proposals}</Typography>
                      <Typography variant="caption" color="text.secondary">proposals</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default MyJobs;
