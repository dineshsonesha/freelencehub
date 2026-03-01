import React from 'react';
import { Box } from '@mui/material';

const BlankLayout = ({ children }) => (
  <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
    {children}
  </Box>
);

export default BlankLayout;
