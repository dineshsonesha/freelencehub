import React from 'react';
import { Container, Grid, Paper, Typography, Box } from '@mui/material';
import { People, Work, Message, TrendingUp } from '@mui/icons-material';

const AdminDashboard = () => {
  const stats = [
    { title: 'Total Users', value: '0', icon: <People />, color: '#1976d2' },
    { title: 'Total Jobs', value: '0', icon: <Work />, color: '#2e7d32' },
    { title: 'Messages', value: '0', icon: <Message />, color: '#ed6c02' },
    { title: 'Active Today', value: '0', icon: <TrendingUp />, color: '#9c27b0' }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Admin Dashboard
        </Typography>

        <Grid container spacing={3}>
          {stats.map((stat, index) => (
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
      </Container>
  );
};

export default AdminDashboard;
