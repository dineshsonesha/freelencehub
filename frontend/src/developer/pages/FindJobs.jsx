import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, InputAdornment,
  TextField, Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import { availableJobs } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { useNavigate } from 'react-router-dom';

const FindJobs = () => {
  const nav = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [budget, setBudget] = useState('All');

  const categories = ['All', ...new Set(availableJobs.map(j => j.category))];
  const budgetRanges = ['All', 'Under ₹500', '₹500–₹2000', '₹2000+'];

  const filtered = availableJobs.filter(j => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || j.category === category;
    const matchBudget = budget === 'All' ||
      (budget === 'Under ₹500' && j.budget < 500) ||
      (budget === '₹500–₹2000' && j.budget >= 500 && j.budget <= 2000) ||
      (budget === '₹2000+' && j.budget > 2000);
    return matchSearch && matchCat && matchBudget;
  });

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField fullWidth placeholder="Search jobs…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select value={category} label="Category" onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Budget</InputLabel>
                <Select value={budget} label="Budget" onChange={e => setBudget(e.target.value)}>
                  {budgetRanges.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Typography variant="body2" color="text.secondary" mb={2}>{filtered.length} jobs found</Typography>
      <Grid container spacing={2.5}>
        {filtered.map(job => (
          <Grid item xs={12} md={6} key={job.id}>
            <Card sx={{ height: '100%', '&:hover': { boxShadow: 6 }, transition: 'box-shadow .2s' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>{job.title}</Typography>
                  <Chip label={job.type} size="small" color="primary" variant="outlined" sx={{ ml: 1 }} />
                </Box>
                <Typography variant="body2" color="text.secondary" mb={2} sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {job.description}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {job.skills.map(s => <Chip key={s} label={s} size="small" />)}
                </Box>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AttachMoneyIcon fontSize="small" color="success" />
                      <Typography variant="body2" fontWeight={600}>{formatCurrency(job.budget)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">{job.location}</Typography>
                    </Box>
                  </Box>
                  <Button variant="contained" size="small" onClick={() => nav(`/developer/find-jobs/${job.id}`)}>Apply Now</Button>
                </Box>
                <Typography variant="caption" color="text.secondary">{job.proposals} proposals • Posted {job.postedDate}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FindJobs;
