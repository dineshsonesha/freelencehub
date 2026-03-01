import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, TextField,
  Stepper, Step, StepLabel, Grid, Alert,
  Select, MenuItem, FormControl, InputLabel, InputAdornment,
} from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

const steps = ['Project Info', 'Tech Details', 'Pricing', 'Review & Submit'];

const CATS = ['Web App', 'Mobile App', 'UI/UX Design', 'API / Backend', 'DevOps', 'Data Science', 'Other'];

const initial = { title: '', desc: '', category: '', techStack: '', demoUrl: '', price: '', license: 'Commercial', files: '' };

const PostProject = () => {
  const [active, setActive] = useState(0);
  const [form, setForm] = useState(initial);
  const [done, setDone] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const next = () => { if (active < steps.length - 1) setActive(a => a + 1); };
  const back = () => setActive(a => a - 1);
  const submit = () => setDone(true);

  if (done) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Card sx={{ maxWidth: 480, width: '100%', textAlign: 'center', p: 4 }}>
          <Typography variant="h4" mb={1}>🎉</Typography>
          <Typography variant="h5" fontWeight={700} mb={1}>Project Listed!</Typography>
          <Typography color="text.secondary" mb={3}>Your project <strong>"{form.title || 'New Project'}"</strong> is now live on the marketplace.</Typography>
          <Button variant="contained" onClick={() => { setDone(false); setForm(initial); setActive(0); }}>Post Another</Button>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={700} mb={3}>Sell a Project</Typography>
      <Stepper activeStep={active} sx={{ mb: 4 }}>
        {steps.map(s => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
      </Stepper>

      <Card>
        <CardContent sx={{ p: 3 }}>
          {active === 0 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}><TextField fullWidth required label="Project Title" value={form.title} onChange={e => set('title', e.target.value)} /></Grid>
              <Grid item xs={12}><TextField fullWidth required multiline rows={4} label="Project Description" value={form.desc} onChange={e => set('desc', e.target.value)} /></Grid>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select value={form.category} label="Category" onChange={e => set('category', e.target.value)}>
                    {CATS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}
          {active === 1 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}><TextField fullWidth label="Tech Stack (comma separated)" placeholder="React, Node.js, MongoDB" value={form.techStack} onChange={e => set('techStack', e.target.value)} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Demo / Preview URL" placeholder="https://demo.example.com" value={form.demoUrl} onChange={e => set('demoUrl', e.target.value)} /></Grid>
              <Grid item xs={12}><TextField fullWidth multiline rows={3} label="What's Included (files / features)" value={form.files} onChange={e => set('files', e.target.value)} /></Grid>
            </Grid>
          )}
          {active === 2 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Price" type="number" value={form.price} onChange={e => set('price', e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><AttachMoneyIcon /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>License Type</InputLabel>
                  <Select value={form.license} label="License Type" onChange={e => set('license', e.target.value)}>
                    {['Commercial', 'Personal', 'Extended Commercial'].map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}
          {active === 3 && (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>Please review your project listing before submitting.</Alert>
              {[['Title', form.title], ['Category', form.category], ['Tech Stack', form.techStack], ['Price', form.price ? `₹${form.price}` : '—'], ['License', form.license]].map(([k, v]) => (
                <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography color="text.secondary">{k}</Typography>
                  <Typography fontWeight={600}>{v || '—'}</Typography>
                </Box>
              ))}
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button disabled={active === 0} onClick={back}>Back</Button>
            {active < steps.length - 1
              ? <Button variant="contained" onClick={next}>Continue</Button>
              : <Button variant="contained" color="success" onClick={submit}>List Project</Button>}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PostProject;
