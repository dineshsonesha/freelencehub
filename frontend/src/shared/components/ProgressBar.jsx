import React from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';

const ProgressBar = ({ value, color, label, height = 8 }) => (
  <Box>
    {label && (
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Typography variant="caption" fontWeight={700}>{value}%</Typography>
      </Box>
    )}
    <LinearProgress
      variant="determinate"
      value={value}
      sx={{
        height,
        borderRadius: 4,
        bgcolor: 'action.hover',
        '& .MuiLinearProgress-bar': {
          bgcolor: color || (value >= 80 ? '#10b981' : value >= 50 ? '#6366f1' : '#f59e0b'),
          borderRadius: 4,
        },
      }}
    />
  </Box>
);

export default ProgressBar;
