import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, CardMedia, Typography, Chip, Button,
  Rating, Select, MenuItem, FormControl, InputLabel, Divider,
} from '@mui/material';
import { ShoppingCartOutlined } from '@mui/icons-material';
import SearchBar from '../../shared/components/SearchBar';
import { marketplaceItems } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'top-rated', label: 'Top Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

const Marketplace = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sort, setSort] = useState('featured');

  const categories = ['all', ...new Set(marketplaceItems.map(m => m.category))];
  const filtered = [...marketplaceItems.filter(item => {
    const m = item.title.toLowerCase().includes(search.toLowerCase());
    const c = categoryFilter === 'all' || item.category === categoryFilter;
    return m && c;
  })].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'top-rated') return b.rating - a.rating;
    if (sort === 'popular') return b.sales - a.sales;
    return b.featured ? 1 : -1;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>

          <Typography variant="body2" color="text.secondary">Buy ready-made projects, templates & components</Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: '12px !important' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search products..." sx={{ flex: 1, minWidth: 200 }} />
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Category</InputLabel>
              <Select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} label="Category">
                {categories.map(c => <MenuItem key={c} value={c} sx={{ textTransform: 'capitalize' }}>{c === 'all' ? 'All Categories' : c}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 170 }}>
              <InputLabel>Sort By</InputLabel>
              <Select value={sort} onChange={e => setSort(e.target.value)} label="Sort By">
                {sortOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {filtered.map(item => (
          <Grid item xs={12} sm={6} lg={3} key={item.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', '&:hover': { boxShadow: 4 } }}>
              <Box sx={{ position: 'relative' }}>
                <CardMedia component="img" height={140} image={item.thumbnail} alt={item.title} />
                {item.featured && <Chip label="Featured" size="small" color="primary" sx={{ position: 'absolute', top: 8, left: 8, fontSize: 10 }} />}
              </Box>
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Chip label={item.category} size="small" variant="outlined" sx={{ mb: 1, alignSelf: 'flex-start', fontSize: 10 }} />
                <Typography variant="subtitle2" fontWeight={700} mb={0.5} sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                  {item.technologies.map(t => <Chip key={t} label={t} size="small" sx={{ fontSize: 9, height: 18 }} />)}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                  <Rating value={item.rating} precision={0.1} readOnly size="small" />
                  <Typography variant="caption" color="text.secondary">({item.reviews})</Typography>
                </Box>
                <Typography variant="caption" color="text.secondary" mb={1}>{item.sales} sales · by {item.seller.name}</Typography>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="primary.main" fontWeight={800}>{formatCurrency(item.price)}</Typography>
                    {item.originalPrice && (
                      <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.disabled' }}>
                        {formatCurrency(item.originalPrice)}
                      </Typography>
                    )}
                  </Box>
                  <Button size="small" variant="contained" startIcon={<ShoppingCartOutlined />} sx={{ borderRadius: 2 }}>Buy</Button>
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
