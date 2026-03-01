import React from 'react';
import {
  Box, Card, CardContent, Typography, Button, Divider,
  List, ListItem, ListItemAvatar, ListItemText, Avatar,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { developerWallet } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import StatusBadge from '../../shared/components/StatusBadge';

const iconFor = type => type === 'earning' || type === 'tip' || type === 'payment' ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />;
const colorFor = type => type === 'earning' || type === 'tip' || type === 'payment' ? 'success' : type === 'withdrawal' ? 'warning' : 'info';

const Wallet = () => (
  <Box>
    <Box sx={{ display: 'flex', gap: 2.5, mb: 3, flexWrap: 'wrap' }}>
      <Card sx={{ flex: '1 1 240px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
        <CardContent sx={{ color: '#fff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <AccountBalanceWalletIcon />
            <Typography variant="body2" sx={{ opacity: .85 }}>Available Balance</Typography>
          </Box>
          <Typography variant="h3" fontWeight={800}>{formatCurrency(developerWallet.balance)}</Typography>
          <Button variant="contained" size="small" sx={{ mt: 2, bgcolor: 'rgba(255,255,255,.2)', color: '#fff' }}>Withdraw Funds</Button>
        </CardContent>
      </Card>
      <Card sx={{ flex: '1 1 200px' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <HourglassEmptyIcon color="warning" />
            <Typography variant="body2" color="text.secondary">Pending Release</Typography>
          </Box>
          <Typography variant="h4" fontWeight={800} color="warning.main">{formatCurrency(developerWallet.pending)}</Typography>
          <Typography variant="caption" color="text.secondary">Released after milestone approval</Typography>
        </CardContent>
      </Card>
      <Card sx={{ flex: '1 1 200px' }}>
        <CardContent>
          <Typography variant="body2" color="text.secondary" mb={1}>Total Earned (All Time)</Typography>
          <Typography variant="h4" fontWeight={800} color="primary">{formatCurrency(developerWallet.totalEarned)}</Typography>
        </CardContent>
      </Card>
    </Box>

    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={700} mb={2}>Transaction History</Typography>
        <List disablePadding>
          {developerWallet.transactions.map((t, i) => (
            <React.Fragment key={t.id}>
              {i > 0 && <Divider />}
              <ListItem disableGutters>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: `${colorFor(t.type)}.light`, color: `${colorFor(t.type)}.main` }}>
                    {iconFor(t.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={t.note || t.description || 'Transaction'}
                  secondary={formatDate(t.date)}
                  primaryTypographyProps={{ fontWeight: 600 }}
                />
                <Box sx={{ textAlign: 'right', minWidth: 120 }}>
                  <Typography fontWeight={800} color={t.type === 'withdrawal' ? 'error.main' : 'success.main'}>
                    {t.type === 'withdrawal' ? '-' : '+'}{formatCurrency(Math.abs(t.amount))}
                  </Typography>
                  <StatusBadge status={t.status} />
                </Box>
              </ListItem>
            </React.Fragment>
          ))}
        </List>
      </CardContent>
    </Card>
  </Box>
);

export default Wallet;
