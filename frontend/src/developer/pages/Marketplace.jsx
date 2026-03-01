import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Rating, InputAdornment, TextField, Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DownloadIcon from '@mui/icons-material/Download';
import { developerMarketplace } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';

const Marketplace = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [bought, setBought] = useState([]);

  const categories = ['All', ...new Set(developerMarketplace.map(i => i.category))];
  const filtered = developerMarketplace.filter(i =>
    (category === 'All' || i.category === category) &&
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField fullWidth placeholder="Search marketplace…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select value={category} label="Category" onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {filtered.map(item => (
          <Grid item xs={12} sm={6} md={4} key={item.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', '&:hover': { boxShadow: 6 }, transition: 'box-shadow .2s' }}>
              <Box sx={{ height: 140, bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="h3">{item.image || '📦'}</Typography>
              </Box>
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Chip label={item.category} size="small" sx={{ mb: 1, alignSelf: 'flex-start' }} />
                <Typography variant="h6" fontWeight={700} mb={0.5}>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary" mb={1} sx={{ flex: 1 }}>{item.description}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Rating value={item.rating} precision={0.5} readOnly size="small" />
                  <Typography variant="caption" color="text.secondary">({item.reviews})</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" fontWeight={800} color="success.main">{formatCurrency(item.price)}</Typography>
                  <Button variant={bought.includes(item.id) ? 'outlined' : 'contained'} size="small"
                    startIcon={bought.includes(item.id) ? <DownloadIcon /> : <ShoppingCartIcon />}
                    onClick={() => setBought(b => b.includes(item.id) ? b : [...b, item.id])}>
                    {bought.includes(item.id) ? 'Download' : 'Buy Now'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Marketplace;
