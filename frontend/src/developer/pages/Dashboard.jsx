import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Avatar, LinearProgress,
  List, ListItem, ListItemText, Chip, Button, Divider,
} from '@mui/material';
import StatCard from '../../shared/components/StatCard';
import StatusBadge from '../../shared/components/StatusBadge';
import { developerStats, developerProfile, activeProjects, myProposals, developerWallet } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import StarIcon from '@mui/icons-material/Star';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const nav = useNavigate();
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar src={developerProfile.avatar} sx={{ width: 56, height: 56 }} />
        <Box>
          <Typography variant="h5" fontWeight={700}>Welcome back, {developerProfile.name.split(' ')[0]}!</Typography>
          <Typography variant="body2" color="text.secondary">{developerProfile.title}</Typography>
        </Box>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
          <Chip label={developerProfile.availability} color="success" size="small" variant="outlined" />
          <Chip label={`⭐ ${developerProfile.rating}`} size="small" />
        </Box>
      </Box>

      <Grid container spacing={2.5} mb={3}>
        {[
          { title: 'Active Projects', value: developerStats.activeProjects, icon: AssignmentIcon, color: '#10b981', subtitle: '+2 this month' },
          { title: 'Total Earned', value: formatCurrency(developerStats.totalEarned), icon: AttachMoneyIcon, color: '#6366f1', trend: 'up', trendValue: '+12%' },
          { title: 'Jobs Applied', value: developerStats.jobsApplied, icon: WorkIcon, color: '#f59e0b', subtitle: '+5 this week' },
          { title: 'Avg Rating', value: developerStats.avgRating, icon: StarIcon, color: '#ec4899', subtitle: 'Excellent' },
        ].map(s => (
          <Grid item xs={12} sm={6} md={3} key={s.label}>
            <StatCard {...s} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Active Projects</Typography>
                <Button size="small" onClick={() => nav('/developer/projects')}>View All</Button>
              </Box>
              {activeProjects.map(p => (
                <Box key={p.id} mb={2}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography fontWeight={600}>{p.title}</Typography>
                    <StatusBadge status={p.status} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">Client: {typeof p.client === 'object' ? p.client.name : p.client} • Due: {p.deadline}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <LinearProgress variant="determinate" value={p.progress} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                    <Typography variant="caption" fontWeight={700}>{p.progress}%</Typography>
                  </Box>
                  <Divider sx={{ mt: 2 }} />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ mb: 2.5, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <CardContent sx={{ color: '#fff' }}>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>Wallet Balance</Typography>
              <Typography variant="h4" fontWeight={800}>{formatCurrency(developerWallet.balance)}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.75 }}>Pending: {formatCurrency(developerWallet.pending)}</Typography>
              <Box sx={{ mt: 2 }}><Button variant="contained" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff' }} onClick={() => nav('/developer/wallet')}>Withdraw</Button></Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Recent Proposals</Typography>
                <Button size="small" onClick={() => nav('/developer/proposals')}>View All</Button>
              </Box>
              <List disablePadding>
                {myProposals.slice(0, 3).map(p => (
                  <ListItem key={p.id} disableGutters divider>
                    <ListItemText
                      primary={<Typography variant="body2" fontWeight={600} noWrap>{p.jobTitle}</Typography>}
                      secondary={formatCurrency(p.bidAmount)}
                    />
                    <StatusBadge status={p.status} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
