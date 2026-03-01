import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { ErrorOutlineOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ textAlign: 'center', p: 4 }}>
      <ErrorOutlineOutlined sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
      <Typography variant="h3" fontWeight={800} mb={1}>404</Typography>
      <Typography variant="h6" color="text.secondary" mb={4}>Page not found</Typography>
      <Button variant="contained" onClick={() => navigate('/')}>Go Home</Button>
    </Box>
  );
};

export default NotFound;
