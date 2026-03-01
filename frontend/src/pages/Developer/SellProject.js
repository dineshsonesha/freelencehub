import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  MenuItem,
  Chip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Alert
} from '@mui/material';
import { Add, Delete, CloudUpload } from '@mui/icons-material';
import { marketplaceAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const categories = [
  { value: 'website-template', label: 'Website Template' },
  { value: 'mobile-app', label: 'Mobile App' },
  { value: 'wordpress-theme', label: 'WordPress Theme' },
  { value: 'react-component', label: 'React Component' },
  { value: 'node-backend', label: 'Node Backend' },
  { value: 'full-stack-app', label: 'Full Stack App' },
  { value: 'ui-kit', label: 'UI Kit' },
  { value: 'admin-dashboard', label: 'Admin Dashboard' },
  { value: 'ecommerce-store', label: 'E-commerce Store' },
  { value: 'other', label: 'Other' }
];

const licenseTypes = [
  { value: 'single-use', label: 'Single Use - One website/project' },
  { value: 'multiple-use', label: 'Multiple Use - Up to 5 projects' },
  { value: 'extended', label: 'Extended - Unlimited projects + resale rights' }
];

export default function SellProject() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    originalPrice: '',
    demoUrl: '',
    documentation: '',
    license: 'single-use'
  });

  const [technologies, setTechnologies] = useState([]);
  const [techInput, setTechInput] = useState('');
  const [features, setFeatures] = useState([]);
  const [featureInput, setFeatureInput] = useState('');
  const [images, setImages] = useState([]);
  const [support, setSupport] = useState({
    included: false,
    duration: '30 days'
  });
  const [updates, setUpdates] = useState({
    included: true,
    duration: '6 months'
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addTechnology = () => {
    if (techInput.trim()) {
      setTechnologies([...technologies, techInput.trim()]);
      setTechInput('');
    }
  };

  const removeTechnology = (index) => {
    setTechnologies(technologies.filter((_, i) => i !== index));
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const removeFeature = (index) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (technologies.length === 0) {
      toast.error('Please add at least one technology');
      return;
    }

    if (features.length === 0) {
      toast.error('Please add at least one feature');
      return;
    }

    if (images.length === 0) {
      toast.error('Please upload at least one image');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      
      // Add basic fields
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          data.append(key, formData[key]);
        }
      });

      // Add arrays
      data.append('technologies', JSON.stringify(technologies));
      data.append('features', JSON.stringify(features));
      data.append('support', JSON.stringify(support));
      data.append('updates', JSON.stringify(updates));

      // Add images
      images.forEach(image => {
        data.append('images', image);
      });

      await marketplaceAPI.create(data);
      toast.success('Project listed successfully!');
      navigate('/developer/marketplace-manage');
    } catch (error) {
      console.error('Error creating listing:', error);
      toast.error(error.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Sell Your Project
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          List your project on the marketplace and earn money from your work
        </Typography>

        <Alert severity="info" sx={{ mb: 3 }}>
          Platform takes 10% commission on each sale. You keep 90% of the price.
        </Alert>

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Info */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Project Title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                helperText="Describe your project, what it does, and what makes it special"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  label="Category"
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>License Type</InputLabel>
                <Select
                  name="license"
                  value={formData.license}
                  onChange={handleInputChange}
                  label="License Type"
                >
                  {licenseTypes.map(license => (
                    <MenuItem key={license.value} value={license.value}>
                      {license.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Pricing */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Price"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Original Price (Optional)"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>
                }}
                helperText="Show a discount by adding original price"
              />
            </Grid>

            {/* Technologies */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Technologies Used *
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g., React, Node.js, MongoDB"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTechnology())}
                />
                <Button
                  variant="contained"
                  onClick={addTechnology}
                  startIcon={<Add />}
                >
                  Add
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {technologies.map((tech, index) => (
                  <Chip
                    key={index}
                    label={tech}
                    onDelete={() => removeTechnology(index)}
                  />
                ))}
              </Box>
            </Grid>

            {/* Features */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Key Features *
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g., Responsive Design, Admin Panel"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                />
                <Button
                  variant="contained"
                  onClick={addFeature}
                  startIcon={<Add />}
                >
                  Add
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {features.map((feature, index) => (
                  <Chip
                    key={index}
                    label={feature}
                    onDelete={() => removeFeature(index)}
                  />
                ))}
              </Box>
            </Grid>

            {/* Images */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Project Images * (Max 5)
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
              >
                Upload Images
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  max={5}
                />
              </Button>
              {images.length > 0 && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  {images.length} image(s) selected
                </Typography>
              )}
            </Grid>

            {/* Demo & Documentation */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Demo URL (Optional)"
                name="demoUrl"
                value={formData.demoUrl}
                onChange={handleInputChange}
                placeholder="https://demo.example.com"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Documentation URL (Optional)"
                name="documentation"
                value={formData.documentation}
                onChange={handleInputChange}
                placeholder="https://docs.example.com"
              />
            </Grid>

            {/* Support & Updates */}
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={support.included}
                    onChange={(e) => setSupport({ ...support, included: e.target.checked })}
                  />
                }
                label="Include Support"
              />
              {support.included && (
                <TextField
                  fullWidth
                  size="small"
                  label="Support Duration"
                  value={support.duration}
                  onChange={(e) => setSupport({ ...support, duration: e.target.value })}
                  sx={{ mt: 1 }}
                />
              )}
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={updates.included}
                    onChange={(e) => setUpdates({ ...updates, included: e.target.checked })}
                  />
                }
                label="Include Updates"
              />
              {updates.included && (
                <TextField
                  fullWidth
                  size="small"
                  label="Updates Duration"
                  value={updates.duration}
                  onChange={(e) => setUpdates({ ...updates, duration: e.target.value })}
                  sx={{ mt: 1 }}
                />
              )}
            </Grid>

            {/* Submit */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'List Project'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
}
