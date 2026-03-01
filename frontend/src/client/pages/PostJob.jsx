import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, TextField,
  Stepper, Step, StepLabel, Grid, Chip, Select, MenuItem,
  FormControl, InputLabel, FormControlLabel, RadioGroup, Radio, Alert,
} from '@mui/material';
import { CheckCircleOutlined } from '@mui/icons-material';

const steps = ['Job Details', 'Requirements', 'Budget & Timeline', 'Review & Post'];

const CATEGORIES = ['Web Development', 'Mobile Development', 'Backend', 'UI/UX Design', 'Data Science', 'AI & ML', 'Marketing', 'CMS', 'Other'];
const EXPERIENCE = ['junior', 'intermediate', 'senior'];
const DURATIONS = ['Less than 1 week', '1–2 weeks', '1 month', '2–3 months', '3–6 months', '6+ months'];

const PostJob = () => {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', skills: '',
    experience: 'intermediate', budgetType: 'fixed',
    budgetMin: '', budgetMax: '', hourlyRate: '',
    duration: '', startDate: '',
  });

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  if (submitted) {
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <CheckCircleOutlined sx={{ fontSize: 80, color: '#10b981', mb: 2 }} />
        <Typography variant="h4" fontWeight={800} mb={1}>Job Posted Successfully!</Typography>
        <Typography variant="body1" color="text.secondary" mb={4}>Your job is live. Developers can now submit proposals.</Typography>
        <Button variant="contained" onClick={() => setSubmitted(false)}>Post Another Job</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>

      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {steps.map(label => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      <Card>
        <CardContent sx={{ p: 3 }}>
          {/* Step 0 – Job Details */}
          {step === 0 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField fullWidth label="Job Title *" value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Build a React SaaS Dashboard" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth multiline rows={5} label="Job Description *" value={form.description} onChange={e => update('description', e.target.value)} placeholder="Describe the project, deliverables, and expectations..." />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category *</InputLabel>
                  <Select value={form.category} onChange={e => update('category', e.target.value)} label="Category *">
                    {CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}

          {/* Step 1 – Requirements */}
          {step === 1 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField fullWidth label="Required Skills (comma separated) *" value={form.skills} onChange={e => update('skills', e.target.value)} placeholder="React, TypeScript, Node.js" helperText="Enter skills separated by commas" />
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                  {form.skills.split(',').filter(Boolean).map(s => <Chip key={s.trim()} label={s.trim()} size="small" onDelete={() => {}} />)}
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Experience Level *</InputLabel>
                  <Select value={form.experience} onChange={e => update('experience', e.target.value)} label="Experience Level *">
                    {EXPERIENCE.map(e => <MenuItem key={e} value={e} sx={{ textTransform: 'capitalize' }}>{e}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}

          {/* Step 2 – Budget */}
          {step === 2 && (
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" mb={1} fontWeight={600}>Budget Type</Typography>
                <RadioGroup row value={form.budgetType} onChange={e => update('budgetType', e.target.value)}>
                  <FormControlLabel value="fixed" control={<Radio />} label="Fixed Price" />
                  <FormControlLabel value="hourly" control={<Radio />} label="Hourly Rate" />
                </RadioGroup>
              </Grid>
              {form.budgetType === 'fixed' ? (
                <>
                  <Grid item xs={6}><TextField fullWidth label="Min Budget (₹)" type="number" value={form.budgetMin} onChange={e => update('budgetMin', e.target.value)} /></Grid>
                  <Grid item xs={6}><TextField fullWidth label="Max Budget (₹)" type="number" value={form.budgetMax} onChange={e => update('budgetMax', e.target.value)} /></Grid>
                </>
              ) : (
                <Grid item xs={6}><TextField fullWidth label="Hourly Rate (₹/hr)" type="number" value={form.hourlyRate} onChange={e => update('hourlyRate', e.target.value)} /></Grid>
              )}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Project Duration</InputLabel>
                  <Select value={form.duration} onChange={e => update('duration', e.target.value)} label="Project Duration">
                    {DURATIONS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}

          {/* Step 3 – Review */}
          {step === 3 && (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>Review your job details before posting.</Alert>
              {[
                { label: 'Title', value: form.title || '—' },
                { label: 'Category', value: form.category || '—' },
                { label: 'Experience', value: form.experience },
                { label: 'Budget Type', value: form.budgetType === 'fixed' ? `Fixed: ₹${form.budgetMin} – ₹${form.budgetMax}` : `Hourly: ₹${form.hourlyRate}/hr` },
                { label: 'Duration', value: form.duration || '—' },
                { label: 'Skills', value: form.skills || '—' },
              ].map(row => (
                <Box key={row.label} sx={{ display: 'flex', py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ width: 140, flexShrink: 0 }}>{row.label}</Typography>
                  <Typography variant="body2" fontWeight={600}>{row.value}</Typography>
                </Box>
              ))}
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button variant="outlined" onClick={() => setStep(s => Math.max(s - 1, 0))} disabled={step === 0}>Back</Button>
            {step < 3 ? (
              <Button variant="contained" onClick={() => setStep(s => s + 1)}>Next</Button>
            ) : (
              <Button variant="contained" color="success" onClick={() => setSubmitted(true)}>Post Job</Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PostJob;
