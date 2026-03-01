import React from 'react';
import { Box, Typography } from '@mui/material';
import { ConstructionOutlined } from '@mui/icons-material';

const ComingSoon = () => (
  <Box sx={{ textAlign: 'center', p: 4 }}>
    <ConstructionOutlined sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
    <Typography variant="h4" fontWeight={800} mb={1}>Coming Soon</Typography>
    <Typography variant="body1" color="text.secondary">This feature is under construction.</Typography>
  </Box>
);

export default ComingSoon;
