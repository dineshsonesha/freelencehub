import React from 'react';
import { Box, Grid, Card, CardContent, CardMedia, Typography, Button, Divider } from '@mui/material';
import { DownloadOutlined, ReceiptOutlined } from '@mui/icons-material';
import { clientPurchases } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import StatusBadge from '../../shared/components/StatusBadge';

const MyPurchases = () => (
  <Box>
    {clientPurchases.length === 0 ? (
      <Typography color="text.secondary">No purchases yet.</Typography>
    ) : (
      <Grid container spacing={2.5}>
        {clientPurchases.map(p => (
          <Grid item xs={12} sm={6} md={4} key={p.id}>
            <Card>
              <CardMedia component="img" height={140} image={p.item.thumbnail} alt={p.item.title} />
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>{p.item.title}</Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>By {p.seller}</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" color="primary.main" fontWeight={700}>{formatCurrency(p.price)}</Typography>
                  <StatusBadge status={p.status} />
                </Box>
                <Typography variant="caption" color="text.secondary">Purchased {formatDate(p.purchasedAt)}</Typography>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="contained" startIcon={<DownloadOutlined />} sx={{ flex: 1 }}>Download</Button>
                  <Button size="small" variant="outlined" startIcon={<ReceiptOutlined />} sx={{ flex: 1 }}>Receipt</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    )}
  </Box>
);

export default MyPurchases;
