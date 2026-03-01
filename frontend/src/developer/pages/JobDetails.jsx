import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Chip, Divider,
  TextField, Slider, Alert, LinearProgress,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { availableJobs } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';
import { useNavigate, useParams } from 'react-router-dom';

const JobDetails = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const job = availableJobs.find(j => j.id === id) || availableJobs[0];
  const [bid, setBid] = useState(job.budget);
  const [cover, setCover] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = () => { if (cover.trim()) setSubmitted(true); };

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => nav('/developer/find-jobs')} sx={{ mb: 2 }}>Back to Jobs</Button>
      {submitted && <Alert severity="success" sx={{ mb: 2 }}>Proposal submitted successfully!</Alert>}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2 }}>
          <Card sx={{ mb: 2.5 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h5" fontWeight={700}>{job.title}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Chip label={job.category} size="small" />
                    <Chip label={job.type} size="small" variant="outlined" color="primary" />
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h5" fontWeight={800} color="success.main">{formatCurrency(job.budget)}</Typography>
                  <Typography variant="caption" color="text.secondary">{job.duration}</Typography>
                </Box>
              </Box>
              <Typography variant="body1" mb={2}>{job.description}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography fontWeight={700} mb={1}>Required Skills</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {job.skills.map(s => <Chip key={s} label={s} size="small" color="primary" variant="outlined" />)}
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <LocationOnIcon color="action" />
                  <Typography variant="body2">{job.location}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AttachMoneyIcon color="action" />
                  <Typography variant="body2">{job.proposals} proposals submitted</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>Submit Proposal</Typography>
              {!submitted ? (
                <>
                  <Typography variant="body2" color="text.secondary" mb={1}>Your Bid Amount</Typography>
                  <Typography variant="h5" fontWeight={800} mb={1} color="primary">{formatCurrency(bid)}</Typography>
                  <Slider value={bid} onChange={(_, v) => setBid(v)} min={100} max={10000} step={50} sx={{ mb: 3 }} />
                  <TextField fullWidth multiline rows={5} label="Cover Letter" value={cover}
                    onChange={e => setCover(e.target.value)} placeholder="Describe your approach and relevant experience…" sx={{ mb: 2 }} />
                  <LinearProgress variant="determinate" value={(cover.length / 500) * 100} sx={{ mb: 0.5, borderRadius: 2 }} />
                  <Typography variant="caption" color="text.secondary">{cover.length}/500 characters</Typography>
                  <Button fullWidth variant="contained" sx={{ mt: 2 }} onClick={submit} disabled={!cover.trim()}>Submit Proposal</Button>
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography color="success.main" variant="h6" fontWeight={700}>Proposal Submitted!</Typography>
                  <Typography variant="body2" color="text.secondary" mt={1}>The client will review and get back to you.</Typography>
                  <Button variant="outlined" sx={{ mt: 2 }} onClick={() => nav('/developer/proposals')}>View My Proposals</Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default JobDetails;
