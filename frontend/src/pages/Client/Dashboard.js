import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip
} from '@mui/material';
import { Work, Person, Message, TrendingUp } from '@mui/icons-material';
import { jobAPI } from '../../services/api';

const ClientDashboard = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    completedJobs: 0,
    totalProposals: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await jobAPI.getMyJobs();
      const jobs = response.data.data;
      
      setStats({
        totalJobs: jobs.length,
        activeJobs: jobs.filter(j => j.status === 'open' || j.status === 'in-progress').length,
        completedJobs: jobs.filter(j => j.status === 'completed').length,
        totalProposals: jobs.reduce((sum, job) => sum + job.proposals.length, 0)
      });
      
      setRecentJobs(jobs.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const statCards = [
    { title: 'Total Jobs', value: stats.totalJobs, icon: <Work />, color: '#1976d2' },
    { title: 'Active Jobs', value: stats.activeJobs, icon: <TrendingUp />, color: '#2e7d32' },
    { title: 'Completed', value: stats.completedJobs, icon: <Work />, color: '#ed6c02' },
    { title: 'Total Proposals', value: stats.totalProposals, icon: <Person />, color: '#9c27b0' }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Client Dashboard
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

        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
            <Typography variant="h6">Recent Jobs</Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                component={Link}
                to="/client/post-job"
                size="small"
              >
                Post New Job
              </Button>
              <Button component={Link} to="/client/my-jobs" variant="outlined" size="small">
                View All
              </Button>
            </Box>
          </Box>

          {recentJobs.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="textSecondary" gutterBottom>No jobs posted yet</Typography>
              <Button
                variant="contained"
                component={Link}
                to="/client/post-job"
                sx={{ mt: 2 }}
              >
                Post Your First Job
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {recentJobs.map((job) => (
                <Grid item xs={12} md={6} key={job._id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                        <Typography variant="h6" sx={{ flex: 1 }}>{job.title}</Typography>
                        <Chip
                          label={job.status}
                          color={
                            job.status === 'open' ? 'success' :
                            job.status === 'in-progress' ? 'primary' : 'default'
                          }
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        {job.description.substring(0, 120)}...
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                        {job.skillsRequired?.slice(0, 4).map((skill, idx) => (
                          <Chip key={idx} label={skill} size="small" variant="outlined" />
                        ))}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" color="primary">
                          {job.proposals.length} proposal{job.proposals.length !== 1 ? 's' : ''}
                        </Typography>
                        <Button
                          component={Link}
                          to={`/job/${job._id}`}
                          size="small"
                          variant="text"
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>
      </Container>
  );
};

export default ClientDashboard;
