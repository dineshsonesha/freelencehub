import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Switch, FormControlLabel, Divider, Chip, Grid, Tab, Tabs,
  List, ListItem, ListItemText, ListItemSecondaryAction,
} from '@mui/material';

const TabPanel = ({ value, index, children }) => value === index ? <Box pt={3}>{children}</Box> : null;

const Settings = () => {
  const [tab, setTab] = useState(0);
  const [notif, setNotif] = useState({ email: true, sms: false, jobs: true, messages: true, payments: true, marketing: false });
  const [saved, setSaved] = useState(false);
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        {saved && <Chip label="Saved!" color="success" />}
      </Box>
      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}>
          {['Account', 'Notifications', 'Privacy', 'Payment'].map((t, i) => <Tab key={t} label={t} value={i} />)}
        </Tabs>
        <CardContent>
          <TabPanel value={tab} index={0}>
            <Typography variant="h6" fontWeight={600} mb={2}>Change Password</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Current Password" type="password" /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="New Password" type="password" /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Confirm Password" type="password" /></Grid>
              <Grid item xs={12}><Button variant="contained" onClick={save}>Update Password</Button></Grid>
            </Grid>
            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" fontWeight={600} mb={2}>Two-Factor Authentication</Typography>
            <FormControlLabel control={<Switch />} label="Enable 2FA via authenticator app" />
            <Divider sx={{ my: 3 }} />
            <Button variant="outlined" color="error">Deactivate Account</Button>
          </TabPanel>

          <TabPanel value={tab} index={1}>
            <Typography variant="h6" fontWeight={600} mb={2}>Notification Preferences</Typography>
            <List disablePadding>
              {Object.entries({ email: 'Email Notifications', sms: 'SMS Notifications', jobs: 'New Job Matches', messages: 'New Messages', payments: 'Payment Alerts', marketing: 'Marketing & Tips' }).map(([k, label]) => (
                <ListItem key={k} divider disableGutters>
                  <ListItemText primary={label} />
                  <ListItemSecondaryAction>
                    <Switch checked={notif[k]} onChange={e => setNotif(n => ({ ...n, [k]: e.target.checked }))} />
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
            <Button variant="contained" sx={{ mt: 2 }} onClick={save}>Save Preferences</Button>
          </TabPanel>

          <TabPanel value={tab} index={2}>
            <Typography variant="h6" fontWeight={600} mb={2}>Privacy Settings</Typography>
            {['Show profile publicly', 'Show earnings on profile', 'Allow direct messages from clients', 'Appear in search results'].map(label => (
              <FormControlLabel key={label} control={<Switch defaultChecked />} label={label} sx={{ display: 'flex', mb: 1 }} />
            ))}
            <Button variant="contained" sx={{ mt: 2 }} onClick={save}>Save Settings</Button>
          </TabPanel>

          <TabPanel value={tab} index={3}>
            <Typography variant="h6" fontWeight={600} mb={2}>Payout Method</Typography>
            <Card variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography fontWeight={600}>Bank Account •••• 8765</Typography>
                  <Typography variant="caption" color="text.secondary">INR — Instant transfers available</Typography>
                </Box>
                <Chip label="Default" color="primary" size="small" />
              </Box>
            </Card>
            <Button variant="outlined">+ Add Payout Method</Button>
            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" fontWeight={600} mb={1}>Tax Information</Typography>
            <Button variant="outlined" onClick={save}>Submit Tax Form (W-9)</Button>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;
