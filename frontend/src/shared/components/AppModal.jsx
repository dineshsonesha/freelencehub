import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Typography, Box,
} from '@mui/material';
import { CloseOutlined } from '@mui/icons-material';

const AppModal = ({ open, onClose, title, children, actions, maxWidth = 'sm', fullWidth = true }) => (
  <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth={fullWidth}
    PaperProps={{ sx: { borderRadius: 3 } }}>
    <DialogTitle sx={{ pr: 6 }}>
      <Typography variant="h6" fontWeight={700}>{title}</Typography>
      <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
        <CloseOutlined fontSize="small" />
      </IconButton>
    </DialogTitle>
    <DialogContent dividers>{children}</DialogContent>
    {actions && <DialogActions sx={{ px: 3, pb: 2 }}>{actions}</DialogActions>}
  </Dialog>
);

export default AppModal;
