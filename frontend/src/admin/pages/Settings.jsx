import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Switch, FormControlLabel, Chip, Grid, Tab, Tabs,
  List, ListItem, ListItemText, ListItemSecondaryAction, Alert,
} from '@mui/material';

const TabPanel = ({ value, index, children }) => value === index ? <Box pt={3}>{children}</Box> : null;

const Settings = () => {
  const [tab, setTab] = useState(0);
  const [saved, setSaved] = useState(false);
  const [platform, setPlatform] = useState({ siteName: 'FreelanceHub', commissionRate: '10', currency: 'INR', maxUploadMb: '50' });
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        {saved && <Chip label="Saved!" color="success" />}
      </Box>

      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}>
          {['Platform', 'Security', 'Notifications', 'Maintenance'].map((t, i) => <Tab key={t} label={t} value={i} />)}
        </Tabs>
        <CardContent>
          <TabPanel value={tab} index={0}>
            <Typography variant="h6" fontWeight={600} mb={2}>Platform Configuration</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Platform Name" value={platform.siteName} onChange={e => setPlatform(p => ({ ...p, siteName: e.target.value }))} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Commission Rate (%)" value={platform.commissionRate} onChange={e => setPlatform(p => ({ ...p, commissionRate: e.target.value }))} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Default Currency" value={platform.currency} onChange={e => setPlatform(p => ({ ...p, currency: e.target.value }))} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Max Upload Size (MB)" value={platform.maxUploadMb} onChange={e => setPlatform(p => ({ ...p, maxUploadMb: e.target.value }))} /></Grid>
              <Grid item xs={12}><Button variant="contained" onClick={save}>Save Platform Settings</Button></Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tab} index={1}>
            <Typography variant="h6" fontWeight={600} mb={2}>Security Settings</Typography>
            {['Require email verification', 'Enable two-factor authentication', 'Auto-lock accounts after 5 failed logins', 'Log all admin actions'].map(label => (
              <FormControlLabel key={label} control={<Switch defaultChecked={label !== 'Enable two-factor authentication'} />} label={label} sx={{ display: 'flex', mb: 1 }} />
            ))}
            <Button variant="contained" sx={{ mt: 2 }} onClick={save}>Save Security Settings</Button>
          </TabPanel>

          <TabPanel value={tab} index={2}>
            <Typography variant="h6" fontWeight={600} mb={2}>Admin Notifications</Typography>
            <List disablePadding>
              {[['New Dispute Filed', true], ['User Account Flagged', true], ['New Developer Signup', false], ['Payment Failures', true], ['System Alerts', true]].map(([label, def]) => (
                <ListItem key={label} divider disableGutters>
                  <ListItemText primary={label} />
                  <ListItemSecondaryAction><Switch defaultChecked={def} /></ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
            <Button variant="contained" sx={{ mt: 2 }} onClick={save}>Save Notifications</Button>
          </TabPanel>

          <TabPanel value={tab} index={3}>
            <Alert severity="warning" sx={{ mb: 2 }}>Maintenance mode will make the platform inaccessible to regular users.</Alert>
            <FormControlLabel control={<Switch />} label="Enable Maintenance Mode" sx={{ display: 'flex', mb: 2 }} />
            <TextField fullWidth multiline rows={3} label="Maintenance Message" defaultValue="We're performing scheduled maintenance. We'll be back shortly!" sx={{ mb: 2 }} />
            <Button variant="contained" color="warning" onClick={save}>Save & Apply</Button>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;
