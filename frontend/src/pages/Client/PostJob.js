import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  InputAdornment
} from '@mui/material';
import { AttachMoney } from '@mui/icons-material';
import { jobAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const PostJob = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budgetType: 'fixed',
    budgetMin: '',
    budgetMax: '',
    duration: '',
    experienceLevel: 'intermediate',
    skillsRequired: ''
  });
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const jobData = {
        ...formData,
        budget: {
          min: parseFloat(formData.budgetMin),
          max: parseFloat(formData.budgetMax),
          type: formData.budgetType
        },
        skillsRequired: formData.skillsRequired.split(',').map(s => s.trim())
      };

      const response = await jobAPI.create(jobData);
      const jobId = response.data.data._id;

      toast.success('Job posted successfully!');

      // Get AI suggestions
      await getAISuggestions(jobId, jobData);

      navigate('/client/my-jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job');
    }
  };

  const getAISuggestions = async (jobId, jobData) => {
    setLoadingAI(true);
    try {
      const response = await aiAPI.suggestDevelopers({
        jobId,
        skillsRequired: jobData.skillsRequired,
        experienceLevel: jobData.experienceLevel,
        budget: jobData.budget,
        description: jobData.description
      });

      setAiSuggestions(response.data.data);
      toast.success('AI-powered developer suggestions ready!');
    } catch (error) {
      console.error('AI suggestion error:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom>
            Post a New Job
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
            Fill in the details and get AI-powered developer recommendations
          </Typography>

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Job Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              margin="normal"
              required
              placeholder="e.g., Build a React E-commerce Website"
            />

            <TextField
              fullWidth
              label="Job Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              margin="normal"
              required
              multiline
              rows={4}
              placeholder="Describe your project requirements in detail..."
            />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                  >
                    <MenuItem value="web-development">Web Development</MenuItem>
                    <MenuItem value="mobile-development">Mobile Development</MenuItem>
                    <MenuItem value="ui-ux-design">UI/UX Design</MenuItem>
                    <MenuItem value="backend-development">Backend Development</MenuItem>
                    <MenuItem value="fullstack-development">Fullstack Development</MenuItem>
                    <MenuItem value="devops">DevOps</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Experience Level</InputLabel>
                  <Select
                    name="experienceLevel"
                    value={formData.experienceLevel}
                    onChange={handleChange}
                    label="Experience Level"
                  >
                    <MenuItem value="beginner">Beginner</MenuItem>
                    <MenuItem value="intermediate">Intermediate</MenuItem>
                    <MenuItem value="expert">Expert</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="Required Skills (comma-separated)"
              name="skillsRequired"
              value={formData.skillsRequired}
              onChange={handleChange}
              margin="normal"
              required
              placeholder="e.g., React, Node.js, MongoDB, TypeScript"
              helperText="Enter skills separated by commas"
            />

            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Budget Type</InputLabel>
                  <Select
                    name="budgetType"
                    value={formData.budgetType}
                    onChange={handleChange}
                    label="Budget Type"
                  >
                    <MenuItem value="fixed">Fixed Price</MenuItem>
                    <MenuItem value="hourly">Hourly Rate</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Min Budget"
                  name="budgetMin"
                  type="number"
                  value={formData.budgetMin}
                  onChange={handleChange}
                  margin="normal"
                  required
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Max Budget"
                  name="budgetMax"
                  type="number"
                  value={formData.budgetMax}
                  onChange={handleChange}
                  margin="normal"
                  required
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>
                  }}
                />
              </Grid>
            </Grid>

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Project Duration</InputLabel>
              <Select
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                label="Project Duration"
              >
                <MenuItem value="less-than-week">Less than a week</MenuItem>
                <MenuItem value="1-2-weeks">1-2 weeks</MenuItem>
                <MenuItem value="2-4-weeks">2-4 weeks</MenuItem>
                <MenuItem value="1-2-months">1-2 months</MenuItem>
                <MenuItem value="more-than-2-months">More than 2 months</MenuItem>
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              sx={{ mt: 3 }}
            >
              Post Job & Get AI Suggestions
            </Button>
          </form>

          {loadingAI && (
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography>Getting AI-powered developer recommendations...</Typography>
            </Box>
          )}

          {aiSuggestions.length > 0 && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" gutterBottom>
                AI Recommended Developers
              </Typography>
              {aiSuggestions.map((suggestion, idx) => (
                <Paper key={idx} sx={{ p: 2, mb: 2 }}>
                  <Typography variant="subtitle1">{suggestion.developer.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Match Score: {suggestion.matchScore}%
                  </Typography>
                  <Typography variant="body2">{suggestion.reason}</Typography>
                  <Box sx={{ mt: 1 }}>
                    {suggestion.developer.skills?.slice(0, 5).map((skill, i) => (
                      <Chip key={i} label={skill} size="small" sx={{ mr: 1 }} />
                    ))}
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Paper>
      </Container>
  );
};

export default PostJob;
