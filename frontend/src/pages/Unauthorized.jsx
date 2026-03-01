import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ textAlign: 'center', p: 4 }}>
      <LockOutlined sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
      <Typography variant="h4" fontWeight={800} mb={1}>Access Denied</Typography>
      <Typography variant="body1" color="text.secondary" mb={4}>You don't have permission to view this page.</Typography>
      <Button variant="contained" onClick={() => navigate('/')}>Go Home</Button>
    </Box>
  );
};

export default Unauthorized;
