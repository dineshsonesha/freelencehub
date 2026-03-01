import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Avatar, Divider, Chip, Tabs, Tab, Alert, IconButton, Paper,
  InputAdornment,
} from '@mui/material';
import {
  EditOutlined, CameraAltOutlined, LocationOnOutlined,
  BusinessOutlined, LinkOutlined, StarOutlined, WorkHistoryOutlined,
  MonetizationOnOutlined, CalendarTodayOutlined, LockOutlined,
  PersonOutlined, NotificationsOutlined, SecurityOutlined,
} from '@mui/icons-material';
import { clientProfile } from '../../data/client.mock';

const StatCard = ({ label, value, icon, color }) => (
  <Box sx={{ textAlign: 'center', flex: 1 }}>
    <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 0.75, color }}>
      {icon}
    </Box>
    <Typography variant="h6" fontWeight={800} lineHeight={1}>{value}</Typography>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
  </Box>
);

const ProfilePage = () => {
  const [profile, setProfile] = useState(clientProfile);
  const [tab, setTab] = useState(0);
  const [saved, setSaved] = useState(false);

  const update = (k, v) => setProfile(p => ({ ...p, [k]: v }));
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  return (
    <Box>
      {saved && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSaved(false)}>Profile updated successfully!</Alert>}

      {/* Cover + Avatar section */}
      <Card sx={{ mb: 3, overflow: 'visible', position: 'relative' }}>
        {/* Cover banner */}
        <Box sx={{
          height: 140, borderRadius: '12px 12px 0 0',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #a78bfa 70%, #c4b5fd 100%)',
          position: 'relative',
        }}>
          <IconButton size="small" sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(0,0,0,0.3)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' } }}>
            <CameraAltOutlined fontSize="small" />
          </IconButton>
        </Box>

        <CardContent sx={{ pt: 0 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end', mt: -5 }}>
            {/* Avatar */}
            <Box sx={{ position: 'relative', flexShrink: 0 }}>
              <Avatar
                src={profile.avatar}
                sx={{ width: 90, height: 90, border: '4px solid white', boxShadow: 3 }}
              />
              <IconButton
                size="small"
                sx={{ position: 'absolute', bottom: 2, right: 2, width: 24, height: 24, bgcolor: '#6366f1', color: '#fff', '&:hover': { bgcolor: '#4f46e5' } }}>
                <CameraAltOutlined sx={{ fontSize: 12 }} />
              </IconButton>
            </Box>

            {/* Name + role */}
            <Box sx={{ flex: 1, minWidth: 200, mt: 5.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="h5" fontWeight={800}>{profile.name}</Typography>
                <Chip label="Client" size="small" sx={{ bgcolor: '#6366f1', color: '#fff', fontSize: 10, height: 20, fontWeight: 700 }} />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 0.5 }}>
                {profile.company && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <BusinessOutlined sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">{profile.company}</Typography>
                  </Box>
                )}
                {profile.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationOnOutlined sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">{profile.location}</Typography>
                  </Box>
                )}
              </Box>
            </Box>

            <Button variant="contained" startIcon={<EditOutlined />} onClick={save}
              sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' }, borderRadius: 2, mb: { xs: 0, sm: 0 } }}>
              Save Changes
            </Button>
          </Box>

          {/* Stats row */}
          <Divider sx={{ my: 2.5 }} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'space-around' }}>
            <StatCard label="Jobs Posted" value="24" icon={<WorkHistoryOutlined fontSize="small" />} color="#6366f1" />
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <StatCard label="Total Spent" value={`₹${(profile.totalSpent / 1000).toFixed(0)}k`} icon={<MonetizationOnOutlined fontSize="small" />} color="#10b981" />
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <StatCard label="Rating" value={`${profile.rating}★`} icon={<StarOutlined fontSize="small" />} color="#f59e0b" />
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <StatCard label="Member Since" value={profile.memberSince} icon={<CalendarTodayOutlined fontSize="small" />} color="#8b5cf6" />
          </Box>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2 }}>
            <Tab label="Profile Info" icon={<PersonOutlined fontSize="small" />} iconPosition="start" sx={{ minHeight: 52, textTransform: 'none', fontWeight: 600 }} />
            <Tab label="Security" icon={<SecurityOutlined fontSize="small" />} iconPosition="start" sx={{ minHeight: 52, textTransform: 'none', fontWeight: 600 }} />
            <Tab label="Notifications" icon={<NotificationsOutlined fontSize="small" />} iconPosition="start" sx={{ minHeight: 52, textTransform: 'none', fontWeight: 600 }} />
          </Tabs>
        </Box>

        <CardContent sx={{ pt: 3 }}>
          {tab === 0 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={700} mb={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonOutlined fontSize="small" sx={{ color: '#6366f1' }} /> Personal Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Full Name" value={profile.name}
                  onChange={e => update('name', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><PersonOutlined fontSize="small" sx={{ color: 'text.disabled' }} /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Email Address" value={profile.email}
                  onChange={e => update('email', e.target.value)} type="email" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Company / Organization" value={profile.company}
                  onChange={e => update('company', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><BusinessOutlined fontSize="small" sx={{ color: 'text.disabled' }} /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Website" value={profile.website || ''}
                  onChange={e => update('website', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><LinkOutlined fontSize="small" sx={{ color: 'text.disabled' }} /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Location" value={profile.location}
                  onChange={e => update('location', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><LocationOnOutlined fontSize="small" sx={{ color: 'text.disabled' }} /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="About / Bio" multiline rows={3}
                  value={profile.bio || ''}
                  onChange={e => update('bio', e.target.value)}
                  placeholder="Tell developers about your company and the types of projects you post…" />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button variant="contained" onClick={save} sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' }, minWidth: 140 }}>
                    Save Profile
                  </Button>
                </Box>
              </Grid>
            </Grid>
          )}

          {tab === 1 && (
            <Grid container spacing={2.5} maxWidth={520}>
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={700} mb={1} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LockOutlined fontSize="small" sx={{ color: '#6366f1' }} /> Change Password
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Current Password" type="password" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="New Password" type="password" helperText="Minimum 8 characters" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Confirm New Password" type="password" />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" sx={{ bgcolor: '#6366f1', '&:hover': { bgcolor: '#4f46e5' } }}>Update Password</Button>
              </Grid>
            </Grid>
          )}

          {tab === 2 && (
            <Box>
              <Typography variant="subtitle1" fontWeight={700} mb={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NotificationsOutlined fontSize="small" sx={{ color: '#6366f1' }} /> Notification Preferences
              </Typography>
              {[
                ['New Proposals', 'Get notified when developers submit proposals to your jobs'],
                ['Messages', 'Receive alerts for new direct messages'],
                ['Payment Updates', 'Alerts for wallet transactions and payment status'],
                ['Project Milestones', 'Notifications when project milestones are completed'],
              ].map(([label, desc]) => (
                <Paper key={label} variant="outlined" sx={{ p: 2, mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 2 }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{label}</Typography>
                    <Typography variant="caption" color="text.secondary">{desc}</Typography>
                  </Box>
                  <Chip label="On" size="small" color="success" variant="outlined" clickable />
                </Paper>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfilePage;
