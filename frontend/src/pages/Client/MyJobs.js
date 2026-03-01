import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Tabs,
  Tab,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Work,
  AttachMoney,
  Schedule,
  Person,
  Visibility,
  Edit,
  Delete,
  MoreVert
} from '@mui/icons-material';
import { jobAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const MyJobs = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getMyJobs();
      setJobs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = () => {
    switch (tabValue) {
      case 0: return jobs;
      case 1: return jobs.filter(j => j.status === 'open');
      case 2: return jobs.filter(j => j.status === 'in-progress');
      case 3: return jobs.filter(j => j.status === 'completed');
      default: return jobs;
    }
  };

  const handleMenuOpen = (event, job) => {
    setAnchorEl(event.currentTarget);
    setSelectedJob(job);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedJob(null);
  };

  const handleViewJob = (jobId) => {
    navigate(`/job/${jobId}`);
    handleMenuClose();
  };

  const handleEditJob = (jobId) => {
    navigate(`/client/post-job?edit=${jobId}`);
    handleMenuClose();
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await jobAPI.delete(jobId);
        toast.success('Job deleted successfully');
        fetchMyJobs();
      } catch (error) {
        console.error('Error deleting job:', error);
        toast.error('Failed to delete job');
      }
    }
    handleMenuClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'success';
      case 'in-progress': return 'warning';
      case 'completed': return 'default';
      case 'closed': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            My Jobs
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/client/post-job')}
          >
            Post New Job
          </Button>
        </Box>

        <Paper sx={{ mb: 3 }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label={`All Jobs (${jobs.length})`} />
            <Tab label={`Open (${jobs.filter(j => j.status === 'open').length})`} />
            <Tab label={`In Progress (${jobs.filter(j => j.status === 'in-progress').length})`} />
            <Tab label={`Completed (${jobs.filter(j => j.status === 'completed').length})`} />
          </Tabs>
        </Paper>

        {filteredJobs().length === 0 ? (
          <Alert severity="info">
            {tabValue === 0
              ? 'You haven\'t posted any jobs yet. Click "Post New Job" to get started!'
              : `No ${['', 'open', 'in-progress', 'completed'][tabValue]} jobs found.`}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {filteredJobs().map((job) => (
              <Grid item xs={12} key={job._id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Typography
                            variant="h6"
                            sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                            onClick={() => navigate(`/job/${job._id}`)}
                          >
                            {job.title}
                          </Typography>
                          <Chip
                            label={job.status.replace('-', ' ')}
                            color={getStatusColor(job.status)}
                            size="small"
                          />
                        </Box>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2 }}
                        >
                          {job.description?.substring(0, 150)}
                          {job.description?.length > 150 ? '...' : ''}
                        </Typography>

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Work fontSize="small" color="action" />
                            <Typography variant="body2">{job.category}</Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AttachMoney fontSize="small" color="action" />
                            <Typography variant="body2">
                              {job.budget.type === 'fixed'
                                ? `$${job.budget.min} - $${job.budget.max}`
                                : `$${job.budget.min}-$${job.budget.max}/hr`}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Schedule fontSize="small" color="action" />
                            <Typography variant="body2">{job.duration}</Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Person fontSize="small" color="action" />
                            <Typography variant="body2">
                              {job.proposals?.length || 0} proposals
                            </Typography>
                          </Box>
                        </Box>

                        {/* Skills */}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                          {job.skillsRequired?.slice(0, 5).map((skill, index) => (
                            <Chip key={index} label={skill} size="small" variant="outlined" />
                          ))}
                          {job.skillsRequired?.length > 5 && (
                            <Chip
                              label={`+${job.skillsRequired.length - 5} more`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Box>

                        {/* Assigned Developer */}
                        {job.assignedTo && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                            <Avatar sx={{ width: 32, height: 32 }}>
                              {job.assignedTo.name?.[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                Assigned to: {job.assignedTo.name}
                              </Typography>
                            </Box>
                          </Box>
                        )}

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="caption" color="text.secondary">
                          Posted {new Date(job.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>

                      {/* Actions Menu */}
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, job)}
                        size="small"
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Actions Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleViewJob(selectedJob?._id)}>
            <Visibility fontSize="small" sx={{ mr: 1 }} />
            View Details
          </MenuItem>
          <MenuItem onClick={() => handleEditJob(selectedJob?._id)}>
            <Edit fontSize="small" sx={{ mr: 1 }} />
            Edit Job
          </MenuItem>
          <MenuItem onClick={() => handleDeleteJob(selectedJob?._id)}>
            <Delete fontSize="small" sx={{ mr: 1 }} />
            Delete Job
          </MenuItem>
        </Menu>
      </Container>
  );
};

export default MyJobs;
