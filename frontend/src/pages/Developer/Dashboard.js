import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Grid, Paper, Typography, Box, Button } from '@mui/material';
import { Work, Folder, Star, TrendingUp } from '@mui/icons-material';
import { projectAPI, jobAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DeveloperDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProjects: 0,
    completedJobs: 0,
    rating: 0,
    earnings: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const projectsRes = await projectAPI.getAll({ developerId: user.id });
      setStats({
        totalProjects: projectsRes.data.data.length,
        completedJobs: user.completedProjects || 0,
        rating: user.rating || 0,
        earnings: 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const statCards = [
    { title: 'Total Projects', value: stats.totalProjects, icon: <Folder />, color: '#1976d2' },
    { title: 'Completed Jobs', value: stats.completedJobs, icon: <Work />, color: '#2e7d32' },
    { title: 'Rating', value: stats.rating.toFixed(1), icon: <Star />, color: '#ffc107' },
    { title: 'Profile Views', value: '0', icon: <TrendingUp />, color: '#9c27b0' }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Developer Dashboard
        </Typography>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statCards.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: stat.color,
                  color: 'white'
                }}
              >
                <Box sx={{ mr: 2, fontSize: 40 }}>{stat.icon}</Box>
                <Box>
                  <Typography variant="h4">{stat.value}</Typography>
                  <Typography variant="body2">{stat.title}</Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  component={Link}
                  to="/developer/find-jobs"
                >
                  Find Jobs
                </Button>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/developer/add-project"
                >
                  Add Project
                </Button>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/developer/profile-edit"
                >
                  Edit Profile
                </Button>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Profile Completion
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Complete your profile to get more job opportunities
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2">
                  • Add skills
                  <br />• Upload projects
                  <br />• Set hourly rate
                  <br />• Write bio
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
  );
};

export default DeveloperDashboard;
