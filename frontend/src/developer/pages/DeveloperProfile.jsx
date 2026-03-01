import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Avatar, Divider, Chip, Rating,
} from '@mui/material';
import { developerProfile } from '../../data/developer.mock';

const DeveloperProfile = () => {
  const [profile, setProfile] = useState(developerProfile);
  const [saved, setSaved] = useState(false);
  const update = (k, v) => setProfile(p => ({ ...p, [k]: v }));
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        {saved && <Chip label="Saved!" color="success" />}
        <Button variant="contained" onClick={save}>Save Changes</Button>
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar src={profile.avatar} sx={{ width: 96, height: 96, mx: 'auto', mb: 2 }} />
              <Typography variant="h6" fontWeight={700}>{profile.name}</Typography>
              <Typography variant="body2" color="text.secondary" mb={1}>{profile.title}</Typography>
              <Chip label={profile.availability} color="success" size="small" sx={{ mb: 2 }} />
              <Rating value={profile.rating} precision={0.5} readOnly sx={{ display: 'flex', justifyContent: 'center', mb: 1 }} />
              <Typography variant="caption" color="text.secondary">{profile.totalReviews} reviews</Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={1}>
                {[['Jobs Done', profile.completedJobs], ['Success', profile.successRate + '%'], ['Response', profile.responseTime], ['Level', profile.experienceLevel]].map(([k, v]) => (
                  <Grid item xs={6} key={k}>
                    <Typography variant="caption" color="text.secondary" display="block">{k}</Typography>
                    <Typography variant="body2" fontWeight={700}>{v}</Typography>
                  </Grid>
                ))}
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} mb={1} display="block">SKILLS</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {profile.skills.map(s => <Chip key={s} label={s} size="small" variant="outlined" />)}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2.5}>Profile Information</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Full Name" value={profile.name} onChange={e => update('name', e.target.value)} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Email" value={profile.email} onChange={e => update('email', e.target.value)} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Professional Title" value={profile.title} onChange={e => update('title', e.target.value)} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Location" value={profile.location} onChange={e => update('location', e.target.value)} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Hourly Rate" value={profile.hourlyRate} onChange={e => update('hourlyRate', e.target.value)} /></Grid>
                <Grid item xs={12}><TextField fullWidth multiline rows={4} label="Bio" value={profile.bio} onChange={e => update('bio', e.target.value)} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="GitHub URL" value={profile.github || ''} onChange={e => update('github', e.target.value)} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="LinkedIn URL" value={profile.linkedin || ''} onChange={e => update('linkedin', e.target.value)} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DeveloperProfile;
