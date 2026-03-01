import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  Button,
  InputAdornment,
  Paper
} from '@mui/material';
import { Search, Star, WorkOutline } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Layout/Navbar';
import { userAPI } from '../../services/api';

const FindDevelopers = () => {
  const [developers, setDevelopers] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    skills: '',
    availability: '',
    minRate: '',
    maxRate: '',
    sort: 'rating'
  });

  useEffect(() => {
    fetchDevelopers();
  }, [filters]);

  const fetchDevelopers = async () => {
    try {
      const response = await userAPI.getDevelopers(filters);
      setDevelopers(response.data.data);
    } catch (error) {
      console.error('Error fetching developers:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Find Developers
        </Typography>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Search"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  )
                }}
                placeholder="Search by name or bio"
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Availability</InputLabel>
                <Select
                  name="availability"
                  value={filters.availability}
                  onChange={handleFilterChange}
                  label="Availability"
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="busy">Busy</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label="Min Rate"
                name="minRate"
                type="number"
                value={filters.minRate}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                label="Max Rate"
                name="maxRate"
                type="number"
                value={filters.maxRate}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  name="sort"
                  value={filters.sort}
                  onChange={handleFilterChange}
                  label="Sort By"
                >
                  <MenuItem value="rating">Top Rated</MenuItem>
                  <MenuItem value="rate-low">Rate: Low to High</MenuItem>
                  <MenuItem value="rate-high">Rate: High to Low</MenuItem>
                  <MenuItem value="projects">Most Projects</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={3}>
          {developers.map((dev) => (
            <Grid item xs={12} md={6} key={dev._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'start', mb: 2 }}>
                    <Avatar
                      sx={{ width: 60, height: 60, mr: 2 }}
                      src={dev.avatar}
                    >
                      {dev.name.charAt(0)}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6">{dev.name}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Star sx={{ color: '#ffc107', fontSize: 18 }} />
                        <Typography variant="body2">
                          {dev.rating.toFixed(1)} ({dev.completedProjects} projects)
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="textSecondary">
                        ${dev.hourlyRate}/hr
                      </Typography>
                    </Box>
                    <Chip
                      label={dev.availability}
                      size="small"
                      color={dev.availability === 'available' ? 'success' : 'default'}
                    />
                  </Box>

                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {dev.bio ? dev.bio.substring(0, 150) + '...' : 'No bio available'}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    {dev.skills?.slice(0, 5).map((skill, idx) => (
                      <Chip key={idx} label={skill} size="small" variant="outlined" />
                    ))}
                  </Box>

                  <Button
                    component={Link}
                    to={`/client/developer/${dev._id}`}
                    variant="contained"
                    fullWidth
                  >
                    View Profile
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {developers.length === 0 && (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="textSecondary">
              No developers found matching your criteria
            </Typography>
          </Paper>
        )}
      </Container>
  );
};

export default FindDevelopers;
