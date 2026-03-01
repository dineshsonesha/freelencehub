import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  // Job statuses
  open: { label: 'Open', color: 'success' },
  'in-progress': { label: 'In Progress', color: 'primary' },
  completed: { label: 'Completed', color: 'default' },
  cancelled: { label: 'Cancelled', color: 'error' },
  // Proposal statuses
  pending: { label: 'Pending', color: 'warning' },
  shortlisted: { label: 'Shortlisted', color: 'info' },
  hired: { label: 'Hired', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
  // User statuses
  active: { label: 'Active', color: 'success' },
  suspended: { label: 'Suspended', color: 'error' },
  inactive: { label: 'Inactive', color: 'default' },
  // Project progress
  'on-track': { label: 'On Track', color: 'success' },
  'at-risk': { label: 'At Risk', color: 'warning' },
  overdue: { label: 'Overdue', color: 'error' },
  // Dispute
  'under-review': { label: 'Under Review', color: 'warning' },
  resolved: { label: 'Resolved', color: 'success' },
  high: { label: 'High', color: 'error' },
  medium: { label: 'Medium', color: 'warning' },
  low: { label: 'Low', color: 'info' },
  // Transaction
  collected: { label: 'Collected', color: 'success' },
  // Misc
  published: { label: 'Published', color: 'success' },
  draft: { label: 'Draft', color: 'default' },
  available: { label: 'Available', color: 'success' },
  busy: { label: 'Busy', color: 'warning' },
  'not-available': { label: 'Not Available', color: 'error' },
};

const StatusBadge = ({ status, size = 'small' }) => {
  const config = statusConfig[status] || { label: status, color: 'default' };
  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      sx={{ fontWeight: 600, fontSize: size === 'small' ? 11 : 12, textTransform: 'capitalize' }}
    />
  );
};

export default StatusBadge;
