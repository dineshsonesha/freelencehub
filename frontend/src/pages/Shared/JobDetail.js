import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Chip,
  Button,
  Grid,
  Avatar,
  Divider,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import {
  Work,
  Schedule,
  AttachMoney,
  LocationOn,
  Category,
  Person,
  Send,
  CheckCircle,
  AccessTime
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { jobAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proposalDialog, setProposalDialog] = useState(false);
  const [proposal, setProposal] = useState({
    coverLetter: '',
    proposedRate: '',
    estimatedDuration: ''
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getById(id);
      setJob(response.data.data);
    } catch (error) {
      console.error('Error fetching job:', error);
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProposal = async () => {
    try {
      await jobAPI.submitProposal(id, proposal);
      toast.success('Proposal submitted successfully!');
      setProposalDialog(false);
      setProposal({ coverLetter: '', proposedRate: '', estimatedDuration: '' });
      fetchJob();
    } catch (error) {
      console.error('Error submitting proposal:', error);
      toast.error(error.response?.data?.message || 'Failed to submit proposal');
    }
  };

  const hasUserApplied = () => {
    if (!job || !user) return false;
    return job.proposals?.some(p => p.developer._id === user._id || p.developer === user._id);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!job) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Job not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              {/* Header */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h4" gutterBottom>
                  {job.title}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  <Chip icon={<Category />} label={job.category} />
                  <Chip icon={<Work />} label={job.experienceLevel} />
                  <Chip 
                    icon={<AccessTime />} 
                    label={job.status} 
                    color={job.status === 'open' ? 'success' : 'default'}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Posted {new Date(job.createdAt).toLocaleDateString()}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Description */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Job Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {job.description}
                </Typography>
              </Box>

              {/* Skills Required */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Skills Required
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {job.skillsRequired.map((skill, index) => (
                    <Chip key={index} label={skill} color="primary" variant="outlined" />
                  ))}
                </Box>
              </Box>

              {/* Attachments */}
              {job.attachments && job.attachments.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Attachments
                  </Typography>
                  {job.attachments.map((attachment, index) => (
                    <Button
                      key={index}
                      variant="outlined"
                      size="small"
                      href={attachment}
                      target="_blank"
                      sx={{ mr: 1, mb: 1 }}
                    >
                      View Attachment {index + 1}
                    </Button>
                  ))}
                </Box>
              )}

              {/* Proposals */}
              {job.proposals && job.proposals.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Proposals ({job.proposals.length})
                  </Typography>
                  {user && (user.role === 'client' || user.role === 'admin') ? (
                    <List>
                      {job.proposals.map((prop, index) => (
                        <Card key={index} sx={{ mb: 2 }}>
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                              <Avatar>{prop.developer?.name?.[0]}</Avatar>
                              <Box>
                                <Typography variant="subtitle1">{prop.developer?.name}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Rate: ${prop.proposedRate}/hr | Duration: {prop.estimatedDuration}
                                </Typography>
                              </Box>
                            </Box>
                            <Typography variant="body2">{prop.coverLetter}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Submitted {new Date(prop.createdAt).toLocaleDateString()}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      {job.proposals.length} developer(s) have applied for this job
                    </Typography>
                  )}
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Job Details
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <AttachMoney color="primary" />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Budget
                    </Typography>
                    <Typography variant="h6">
                      ${job.budget.min} - ${job.budget.max}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Schedule color="primary" />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Duration
                    </Typography>
                    <Typography variant="body1">
                      {job.duration}
                    </Typography>
                  </Box>
                </Box>

                {job.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocationOn color="primary" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Location
                      </Typography>
                      <Typography variant="body1">
                        {job.location}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>

              {user?.role === 'developer' && (
                <>
                  {hasUserApplied() ? (
                    <Alert severity="success" icon={<CheckCircle />}>
                      You have already applied for this job
                    </Alert>
                  ) : job.status === 'open' ? (
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      startIcon={<Send />}
                      onClick={() => setProposalDialog(true)}
                    >
                      Submit Proposal
                    </Button>
                  ) : (
                    <Alert severity="warning">
                      This job is no longer accepting proposals
                    </Alert>
                  )}
                </>
              )}
            </Paper>

            {/* Client Info */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                About the Client
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ width: 50, height: 50 }}>
                  {job.client?.name?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1">{job.client?.name}</Typography>
                  {job.client?.company && (
                    <Typography variant="body2" color="text.secondary">
                      {job.client.company}
                    </Typography>
                  )}
                </Box>
              </Box>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate(`/profile/${job.client._id}`)}
              >
                View Profile
              </Button>
            </Paper>
          </Grid>
        </Grid>

        {/* Proposal Dialog */}
        <Dialog open={proposalDialog} onClose={() => setProposalDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Submit Proposal</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Cover Letter"
                value={proposal.coverLetter}
                onChange={(e) => setProposal({ ...proposal, coverLetter: e.target.value })}
                sx={{ mb: 2 }}
                required
              />
              <TextField
                fullWidth
                type="number"
                label="Proposed Hourly Rate ($)"
                value={proposal.proposedRate}
                onChange={(e) => setProposal({ ...proposal, proposedRate: e.target.value })}
                sx={{ mb: 2 }}
                required
              />
              <TextField
                fullWidth
                label="Estimated Duration (e.g., 2 weeks, 1 month)"
                value={proposal.estimatedDuration}
                onChange={(e) => setProposal({ ...proposal, estimatedDuration: e.target.value })}
                required
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProposalDialog(false)}>Cancel</Button>
            <Button 
              variant="contained" 
              onClick={handleSubmitProposal}
              disabled={!proposal.coverLetter || !proposal.proposedRate || !proposal.estimatedDuration}
            >
              Submit Proposal
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
  );
};

export default JobDetail;
