import React from 'react';
import {
  Box, Grid, Card, CardContent, Typography,
} from '@mui/material';
import StatCard from '../../shared/components/StatCard';
import { platformStats, revenueChart, userGrowthChart } from '../../data/admin.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import StoreIcon from '@mui/icons-material/Store';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const Stats = () => (
  <Box>
    <Grid container spacing={2.5} mb={3}>
      {[
        { title: 'Total Developers', value: platformStats.totalDevelopers, icon: PeopleIcon, color: '#10b981', trend: 'up', trendValue: '+8%' },
        { title: 'Total Clients', value: platformStats.totalClients, icon: PeopleIcon, color: '#6366f1', trend: 'up', trendValue: '+5%' },
        { title: 'Completed Jobs', value: platformStats.completedJobs, icon: WorkIcon, color: '#f59e0b', trend: 'up', trendValue: '+22%' },
        { title: 'Marketplace Sales', value: formatCurrency(platformStats.marketplaceSales), icon: StoreIcon, color: '#ec4899', trend: 'up', trendValue: '+15%' },
      ].map(s => (
        <Grid item xs={12} sm={6} md={3} key={s.label}><StatCard {...s} /></Grid>
      ))}
    </Grid>

    <Grid container spacing={2.5}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} mb={2}>Revenue Over Time</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={v => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Revenue" />
                <Bar dataKey="commissions" fill="#6366f1" radius={[4, 4, 0, 0]} name="Commissions" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} mb={2}>User Growth</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={userGrowthChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="developers" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Developers" />
                <Line type="monotone" dataKey="clients" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Clients" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Box>
);

export default Stats;
