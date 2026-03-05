import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  open:           { label: 'Open',          bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  'in-progress':  { label: 'In Progress',   bg: 'rgba(99,102,241,0.15)',  text: '#818cf8' },
  completed:      { label: 'Completed',     bg: 'rgba(148,163,184,0.15)', text: '#94a3b8' },
  cancelled:      { label: 'Cancelled',     bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  pending:        { label: 'Pending',       bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  shortlisted:    { label: 'Shortlisted',   bg: 'rgba(14,165,233,0.15)',  text: '#0ea5e9' },
  hired:          { label: 'Hired',         bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  rejected:       { label: 'Rejected',      bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  active:         { label: 'Active',        bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  suspended:      { label: 'Suspended',     bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  inactive:       { label: 'Inactive',      bg: 'rgba(148,163,184,0.15)', text: '#94a3b8' },
  'on-track':     { label: 'On Track',      bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  'at-risk':      { label: 'At Risk',       bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  overdue:        { label: 'Overdue',       bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  'under-review': { label: 'Under Review',  bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  resolved:       { label: 'Resolved',      bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  high:           { label: 'High',          bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  medium:         { label: 'Medium',        bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  low:            { label: 'Low',           bg: 'rgba(14,165,233,0.15)',  text: '#0ea5e9' },
  collected:      { label: 'Collected',     bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  published:      { label: 'Published',     bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  draft:          { label: 'Draft',         bg: 'rgba(148,163,184,0.15)', text: '#94a3b8' },
  available:      { label: 'Available',     bg: 'rgba(16,185,129,0.15)',  text: '#10b981' },
  busy:           { label: 'Busy',          bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  'not-available':{ label: 'Not Available', bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
};

const StatusBadge = ({ status, size = 'small' }) => {
  const cfg = statusConfig[status] || { label: status, bg: 'rgba(148,163,184,0.15)', text: '#94a3b8' };
  return (
    <Chip
      label={cfg.label}
      size={size}
      sx={{
        fontWeight: 600,
        fontSize: size === 'small' ? 11 : 12,
        textTransform: 'capitalize',
        bgcolor: cfg.bg,
        color: cfg.text,
        borderRadius: '6px',
        border: 'none',
        height: size === 'small' ? 24 : 32,
      }}
    />
  );
};

export default StatusBadge;
