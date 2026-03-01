import React from 'react';
import { Container, Typography } from '@mui/material';

const ManageMessages = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4">Manage Messages</Typography>
      <Typography variant="body1" sx={{ mt: 2 }}>
        Monitor all conversations between clients and developers
      </Typography>
    </Container>
  );
};

export default ManageMessages;
