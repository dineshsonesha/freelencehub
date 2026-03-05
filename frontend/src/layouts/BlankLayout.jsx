import React from 'react';
import { Box } from '@mui/material';

const BlankLayout = ({ children }) => (
  <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
    {children}
  </Box>
);

export default BlankLayout;
