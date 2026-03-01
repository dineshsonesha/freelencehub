import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Divider, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel, Alert, LinearProgress,
  IconButton, Tooltip,
} from '@mui/material';
import {
  AddOutlined, ArrowUpwardOutlined, ArrowDownwardOutlined,
  AccountBalanceOutlined, CreditCardOutlined, PaymentsOutlined,
  InfoOutlined, TrendingUpOutlined, ShieldOutlined,
} from '@mui/icons-material';
import { clientWallet } from '../../data/client.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import StatusBadge from '../../shared/components/StatusBadge';

const typeColor = { deposit: '#10b981', payment: '#ef4444', refund: '#f59e0b' };
const typeIcon = {
  deposit: <ArrowDownwardOutlined sx={{ fontSize: 16 }} />,
  payment: <ArrowUpwardOutlined sx={{ fontSize: 16 }} />,
  refund: <TrendingUpOutlined sx={{ fontSize: 16 }} />,
};

const BANK_ACCOUNTS = [
  { id: 1, label: 'Chase Bank ••••4521', icon: '🏦' },
  { id: 2, label: 'PayPal account', icon: '💙' },
  { id: 3, label: 'Add new account…', icon: '➕' },
];

const Wallet = () => {
  const [addOpen, setAddOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [destination, setDestination] = useState(1);
  const [success, setSuccess] = useState('');

  const totalSpent = clientWallet.transactions
    .filter(t => t.amount < 0)
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  const handleAddFunds = () => {
    setAddOpen(false);
    setAmount('');
    setSuccess('add');
    setTimeout(() => setSuccess(''), 3500);
  };

  const handleWithdraw = () => {
    setWithdrawOpen(false);
    setWithdrawAmount('');
    setSuccess('withdraw');
    setTimeout(() => setSuccess(''), 3500);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Chip icon={<ShieldOutlined sx={{ fontSize: 14 }} />} label="Secured by escrow" size="small" color="success" variant="outlined" />
      </Box>

      {success === 'add' && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>Funds added successfully!</Alert>}
      {success === 'withdraw' && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setSuccess('')}>Withdrawal initiated — typically 2–3 business days.</Alert>}

      <Grid container spacing={2.5}>
        {/* Balance card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #a78bfa 100%)', color: '#fff', minHeight: 190 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="caption" sx={{ opacity: 0.8, letterSpacing: 1, textTransform: 'uppercase' }}>Available Balance</Typography>
                <Typography variant="h3" fontWeight={800} my={0.75}>{formatCurrency(clientWallet.balance)}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#86efac' }} />
                  <Typography variant="caption" sx={{ opacity: 0.85 }}>Ready to use</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 2.5, flexWrap: 'wrap' }}>
                <Button
                  size="small" variant="contained" startIcon={<AddOutlined />}
                  onClick={() => setAddOpen(true)}
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.35)' }, color: '#fff', boxShadow: 'none', borderRadius: 2, backdropFilter: 'blur(4px)' }}>
                  Add Funds
                </Button>
                <Button
                  size="small" variant="outlined"
                  startIcon={<PaymentsOutlined />}
                  onClick={() => setWithdrawOpen(true)}
                  sx={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' }, borderRadius: 2 }}>
                  Withdraw
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending card */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ minHeight: 190 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>Pending Release</Typography>
                  <Tooltip title="Funds held in escrow until project completion">
                    <IconButton size="small" sx={{ color: 'text.disabled' }}><InfoOutlined fontSize="small" /></IconButton>
                  </Tooltip>
                </Box>
                <Typography variant="h4" fontWeight={800} color="warning.main">{formatCurrency(clientWallet.pending)}</Typography>
                <Typography variant="caption" color="text.secondary">Held in escrow · auto-released on completion</Typography>
              </Box>
              <LinearProgress variant="determinate" value={65} color="warning" sx={{ mt: 2, borderRadius: 2, height: 6 }} />
              <Typography variant="caption" color="text.secondary" mt={0.5}>65% of active project budget in escrow</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Total spent card */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ minHeight: 190 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={600} mb={1}>Total Spent</Typography>
                <Typography variant="h4" fontWeight={800} color="text.primary">{formatCurrency(totalSpent)}</Typography>
                <Typography variant="caption" color="text.secondary">Lifetime platform spending</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                <Chip label="12 projects funded" size="small" icon={<TrendingUpOutlined sx={{ fontSize: 12 }} />} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Transaction history */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Transaction History</Typography>
                <Chip label={`${clientWallet.transactions.length} transactions`} size="small" />
              </Box>
              {clientWallet.transactions.map((t, idx) => (
                <Box key={t.id}>
                  <Box sx={{
                    display: 'flex', alignItems: 'center', py: 1.75, gap: 2,
                    borderRadius: 2, px: 1, mx: -1,
                    '&:hover': { bgcolor: 'action.hover' }, transition: 'background 0.15s',
                  }}>
                    <Box sx={{
                      width: 40, height: 40, borderRadius: 2, flexShrink: 0,
                      bgcolor: `${typeColor[t.type]}15`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: typeColor[t.type],
                    }}>
                      {typeIcon[t.type]}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{t.note}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDate(t.date)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography variant="subtitle2" fontWeight={700} color={t.amount > 0 ? 'success.main' : 'error.main'}>
                        {t.amount > 0 ? '+' : ''}{formatCurrency(t.amount)}
                      </Typography>
                      <StatusBadge status={t.status} />
                    </Box>
                  </Box>
                  {idx < clientWallet.transactions.length - 1 && <Divider sx={{ mx: -1 }} />}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add Funds Dialog */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Funds</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>Choose amount to add to your wallet balance.</Typography>
          <TextField fullWidth label="Amount (INR)" type="number" value={amount}
            onChange={e => setAmount(e.target.value)} sx={{ mb: 2 }}
            InputProps={{ startAdornment: <Typography sx={{ mr: 1, color: 'text.secondary' }}>₹</Typography> }} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {[100, 250, 500, 1000].map(v => (
              <Chip key={v} label={`₹${v}`} clickable onClick={() => setAmount(String(v))}
                variant={amount === String(v) ? 'filled' : 'outlined'} color={amount === String(v) ? 'primary' : 'default'} size="small" />
            ))}
          </Box>
          <FormControl fullWidth size="small">
            <InputLabel>Payment Method</InputLabel>
            <Select defaultValue="card" label="Payment Method">
              <MenuItem value="card"><Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><CreditCardOutlined fontSize="small" />Credit / Debit Card</Box></MenuItem>
              <MenuItem value="bank"><Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><AccountBalanceOutlined fontSize="small" />Bank Transfer</Box></MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setAddOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" disabled={!amount} onClick={handleAddFunds}>Add {amount ? formatCurrency(Number(amount)) : 'Funds'}</Button>
        </DialogActions>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={withdrawOpen} onClose={() => setWithdrawOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Withdraw Funds</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>Withdrawals are typically processed in 2–3 business days.</Alert>
          <TextField fullWidth label="Withdrawal Amount (INR)" type="number" value={withdrawAmount}
            onChange={e => setWithdrawAmount(e.target.value)} sx={{ mb: 2 }}
            InputProps={{ startAdornment: <Typography sx={{ mr: 1, color: 'text.secondary' }}>₹</Typography> }}
            helperText={`Available: ${formatCurrency(clientWallet.balance)}`} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {[50, 100, 200, 500].map(v => (
              <Chip key={v} label={`₹${v}`} clickable onClick={() => setWithdrawAmount(String(v))}
                variant={withdrawAmount === String(v) ? 'filled' : 'outlined'} color={withdrawAmount === String(v) ? 'primary' : 'default'} size="small" />
            ))}
          </Box>
          <FormControl fullWidth size="small">
            <InputLabel>Destination Account</InputLabel>
            <Select value={destination} onChange={e => setDestination(e.target.value)} label="Destination Account">
              {BANK_ACCOUNTS.map(a => (
                <MenuItem key={a.id} value={a.id}>{a.icon} {a.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setWithdrawOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" color="primary" disabled={!withdrawAmount || Number(withdrawAmount) > clientWallet.balance || Number(withdrawAmount) <= 0} onClick={handleWithdraw}>
            Withdraw {withdrawAmount ? formatCurrency(Number(withdrawAmount)) : ''}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Wallet;
