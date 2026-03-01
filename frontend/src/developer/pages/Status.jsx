import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Switch, FormControlLabel,
  LinearProgress, Chip, Divider, Grid, Alert, List, ListItem, ListItemText,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { developerProfile } from '../../data/developer.mock';

const completionItems = [
  { key: 'avatar', label: 'Profile Photo', done: true, weight: 15 },
  { key: 'bio', label: 'Professional Bio', done: true, weight: 20 },
  { key: 'skills', label: 'Skills (5+)', done: true, weight: 20 },
  { key: 'portfolio', label: 'Portfolio Project', done: true, weight: 20 },
  { key: 'rate', label: 'Hourly Rate Set', done: true, weight: 10 },
  { key: 'github', label: 'GitHub Connected', done: false, weight: 10 },
  { key: 'payment', label: 'Payment Method', done: false, weight: 5 },
];

const availabilityOptions = ['Available', 'Busy', 'Not Available'];

const Status = () => {
  const [availability, setAvailability] = useState(developerProfile.availability);
  const [openToJobs, setOpenToJobs] = useState(true);
  const [saved, setSaved] = useState(false);

  const completionScore = completionItems.filter(i => i.done).reduce((acc, i) => acc + i.weight, 0);
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <Box>
      {saved && <Alert severity="success" sx={{ mb: 2 }}>Status updated successfully!</Alert>}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 2.5 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>Availability Status</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                {availabilityOptions.map(opt => (
                  <Chip key={opt} label={opt}
                    color={availability === opt ? opt === 'Available' ? 'success' : opt === 'Busy' ? 'warning' : 'default' : 'default'}
                    variant={availability === opt ? 'filled' : 'outlined'}
                    onClick={() => setAvailability(opt)}
                    clickable />
                ))}
              </Box>
              <Divider sx={{ my: 2 }} />
              <FormControlLabel control={<Switch checked={openToJobs} onChange={e => setOpenToJobs(e.target.checked)} />} label="Open to new opportunities" />
              <Typography variant="caption" display="block" color="text.secondary" mt={0.5}>
                When enabled, your profile appears in client searches
              </Typography>
              <Button variant="contained" sx={{ mt: 2 }} fullWidth onClick={save}>Update Status</Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" fontWeight={700}>Profile Completion</Typography>
                <Typography variant="h5" fontWeight={800} color="primary">{completionScore}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={completionScore} sx={{ height: 10, borderRadius: 5, mb: 2 }} />
              <List disablePadding>
                {completionItems.map(item => (
                  <ListItem key={item.key} disableGutters>
                    <ListItemText
                      primary={<Typography variant="body2" sx={{ color: item.done ? 'text.primary' : 'text.secondary' }}>{item.label}</Typography>}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" color="text.secondary">+{item.weight}%</Typography>
                      {item.done
                        ? <CheckCircleIcon color="success" fontSize="small" />
                        : <RadioButtonUncheckedIcon color="disabled" fontSize="small" />}
                    </Box>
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

export default Status;
