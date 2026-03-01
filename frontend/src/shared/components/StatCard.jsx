import React from 'react';
import { Box, Paper, Typography, Avatar } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const StatCard = ({ title, value, icon: Icon, color = '#6366f1', trend, trendValue, subtitle }) => {
  const isPositive = trend === 'up';
  return (
    <Paper sx={{ p: 2.5, height: '100%', position: 'relative', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" color="text.secondary" fontWeight={500} mb={0.5}>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1.2, mb: 0.5 }}>
            {value}
          </Typography>
          {(trend || subtitle) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
              {trend && (
                <>
                  {isPositive ? (
                    <TrendingUp sx={{ fontSize: 14, color: '#10b981' }} />
                  ) : (
                    <TrendingDown sx={{ fontSize: 14, color: '#ef4444' }} />
                  )}
                  <Typography variant="caption" sx={{ color: isPositive ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                    {trendValue}
                  </Typography>
                </>
              )}
              {subtitle && (
                <Typography variant="caption" color="text.secondary">&nbsp;{subtitle}</Typography>
              )}
            </Box>
          )}
        </Box>
        <Avatar sx={{ bgcolor: `${color}18`, width: 48, height: 48, borderRadius: '12px' }}>
          <Icon sx={{ color, fontSize: 24 }} />
        </Avatar>
      </Box>
      {/* accent bar */}
      <Box sx={{ position: 'absolute', top: 0, right: 0, width: 4, height: '100%', bgcolor: color, borderRadius: '0 12px 12px 0' }} />
    </Paper>
  );
};

export default StatCard;
