import React from 'react';
import { Box, Breadcrumbs as MuiBreadcrumbs, Typography, Link } from '@mui/material';
import { NavigateNextOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Breadcrumbs = ({ items }) => {
  const navigate = useNavigate();
  return (
    <MuiBreadcrumbs separator={<NavigateNextOutlined fontSize="small" />} sx={{ mb: 2.5 }}>
      {items.map((item, idx) =>
        idx < items.length - 1 ? (
          <Link
            key={item.label}
            component="button"
            variant="body2"
            onClick={() => navigate(item.path)}
            sx={{ color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
            underline="hover"
          >
            {item.label}
          </Link>
        ) : (
          <Typography key={item.label} variant="body2" color="text.primary" fontWeight={600}>
            {item.label}
          </Typography>
        )
      )}
    </MuiBreadcrumbs>
  );
};

export default Breadcrumbs;
