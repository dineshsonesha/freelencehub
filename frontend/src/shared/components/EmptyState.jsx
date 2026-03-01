import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { InboxOutlined } from '@mui/icons-material';

const EmptyState = ({ icon: Icon = InboxOutlined, title = 'Nothing here yet', subtitle, action, actionLabel }) => (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <Icon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
    <Typography variant="h6" fontWeight={600} gutterBottom>{title}</Typography>
    {subtitle && <Typography variant="body2" color="text.secondary" mb={3}>{subtitle}</Typography>}
    {action && (
      <Button variant="contained" onClick={action} sx={{ borderRadius: 2 }}>{actionLabel || 'Get Started'}</Button>
    )}
  </Box>
);

export default EmptyState;
