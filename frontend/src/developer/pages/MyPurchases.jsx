import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, Divider, Avatar,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import ReceiptIcon from '@mui/icons-material/Receipt';
import { developerMarketplace } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';

// Simulate 2 purchased items from the marketplace
const purchases = developerMarketplace.slice(0, 2).map((item, i) => ({
  ...item,
  purchasedDate: i === 0 ? 'Dec 10, 2024' : 'Nov 28, 2024',
  orderId: `ORD-DEV-${1001 + i}`,
  downloadUrl: '#',
}));

const MyPurchases = () => (
  <Box>
    <Grid container spacing={2.5}>
      {purchases.map(item => (
        <Grid item xs={12} md={6} key={item.id}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.light', fontSize: 28 }}>{item.image || '📦'}</Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography fontWeight={700}>{item.title}</Typography>
                  <Chip label={item.category} size="small" sx={{ mt: 0.5 }} />
                </Box>
                <Typography fontWeight={800} color="success.main">{formatCurrency(item.price)}</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" mb={2}>{item.description}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">Order: {item.orderId}</Typography>
                  <Typography variant="caption" color="text.secondary">Purchased: {item.purchasedDate}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" startIcon={<ReceiptIcon />}>Receipt</Button>
                  <Button size="small" variant="contained" startIcon={<DownloadIcon />}>Download</Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Box>
);

export default MyPurchases;
