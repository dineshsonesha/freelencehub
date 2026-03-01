import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Avatar,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  CardMedia,
  Rating,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  Email,
  Phone,
  LocationOn,
  Work,
  AttachMoney,
  Star,
  CheckCircle,
  Language,
  GitHub,
  LinkedIn,
  Message
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { userAPI, projectAPI } from '../../services/api';
import toast from 'react-hot-toast';

const DeveloperProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [developer, setDeveloper] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchDeveloper();
  }, [id]);

  const fetchDeveloper = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getById(id);
      
      if (response.data.data.role !== 'developer') {
        toast.error('This user is not a developer');
        navigate('/');
        return;
      }
      
      setDeveloper(response.data.data);
      
      // Fetch developer's projects - check if already included in response
      if (response.data.projects) {
        setProjects(response.data.projects);
      } else {
        try {
          const projectsRes = await projectAPI.getAll({ developer: id });
          setProjects(projectsRes.data.projects || []);
        } catch (error) {
          console.error('Error fetching projects:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching developer:', error);
      toast.error('Failed to load developer profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!developer) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Developer not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={4}>
          {/* Left Sidebar */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Avatar
                sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
                src={developer.avatar}
              >
                {developer.name?.[0]}
              </Avatar>
              
              <Typography variant="h5" gutterBottom>
                {developer.name}
              </Typography>
              
              <Chip 
                label="DEVELOPER" 
                color="primary" 
                sx={{ mb: 2 }} 
              />

              {developer.rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                  <Rating value={developer.rating} precision={0.5} readOnly />
                  <Typography variant="body2">({developer.rating.toFixed(1)})</Typography>
                </Box>
              )}

              {developer.availability && (
                <Chip 
                  label={developer.availability} 
                  color={developer.availability === 'Available' ? 'success' : 'default'}
                  icon={<CheckCircle />}
                  sx={{ mb: 2 }}
                />
              )}

              <Divider sx={{ my: 2 }} />

              {/* Stats */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                {developer.completedProjects !== undefined && (
                  <Grid item xs={6}>
                    <Box>
                      <Typography variant="h4" color="primary">
                        {developer.completedProjects}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Projects
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {developer.hourlyRate && (
                  <Grid item xs={6}>
                    <Box>
                      <Typography variant="h4" color="primary">
                        ${developer.hourlyRate}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Per Hour
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Contact Info */}
              <Box sx={{ textAlign: 'left' }}>
                {developer.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Email fontSize="small" color="action" />
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                      {developer.email}
                    </Typography>
                  </Box>
                )}

                {developer.phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Phone fontSize="small" color="action" />
                    <Typography variant="body2">{developer.phone}</Typography>
                  </Box>
                )}

                {developer.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <LocationOn fontSize="small" color="action" />
                    <Typography variant="body2">{developer.location}</Typography>
                  </Box>
                )}
              </Box>

              {/* Social Links */}
              {(developer.portfolio || developer.github || developer.linkedin) && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {developer.portfolio && (
                      <Button
                        startIcon={<Language />}
                        href={developer.portfolio}
                        target="_blank"
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Portfolio
                      </Button>
                    )}
                    {developer.github && (
                      <Button
                        startIcon={<GitHub />}
                        href={developer.github}
                        target="_blank"
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        GitHub
                      </Button>
                    )}
                    {developer.linkedin && (
                      <Button
                        startIcon={<LinkedIn />}
                        href={developer.linkedin}
                        target="_blank"
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        LinkedIn
                      </Button>
                    )}
                  </Box>
                </>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Action Button */}
              <Button
                variant="contained"
                fullWidth
                startIcon={<Message />}
                onClick={() => navigate(`/messages?to=${developer._id}`)}
              >
                Send Message
              </Button>
            </Paper>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
                <Tab label="About" />
                <Tab label="Skills" />
                {projects.length > 0 && <Tab label={`Portfolio (${projects.length})`} />}
              </Tabs>

              {/* About Tab */}
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    About Me
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {developer.bio || 'No bio available'}
                  </Typography>

                  {developer.experience && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Experience
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {developer.experience}
                      </Typography>
                    </Box>
                  )}

                  {developer.education && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Education
                      </Typography>
                      <Typography variant="body1">
                        {developer.education}
                      </Typography>
                    </Box>
                  )}

                  {/* Additional Stats */}
                  <Box sx={{ mt: 3 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <AttachMoney color="primary" />
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  Hourly Rate
                                </Typography>
                                <Typography variant="h6">
                                  ${developer.hourlyRate || 0}/hr
                                </Typography>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Work color="primary" />
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  Projects Completed
                                </Typography>
                                <Typography variant="h6">
                                  {developer.completedProjects || 0}
                                </Typography>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  </Box>
                </Box>
              )}

              {/* Skills Tab */}
              {tabValue === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Technical Skills
                  </Typography>
                  {developer.skills && developer.skills.length > 0 ? (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                      {developer.skills.map((skill, index) => (
                        <Chip 
                          key={index} 
                          label={skill} 
                          color="primary" 
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  ) : (
                    <Typography color="text.secondary">No skills listed</Typography>
                  )}

                  {developer.languages && developer.languages.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Languages
                      </Typography>
                      <List>
                        {developer.languages.map((lang, index) => (
                          <ListItem key={index}>
                            <ListItemText primary={lang} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}

                  {developer.certifications && developer.certifications.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Certifications
                      </Typography>
                      <List>
                        {developer.certifications.map((cert, index) => (
                          <ListItem key={index}>
                            <CheckCircle color="success" sx={{ mr: 1 }} />
                            <ListItemText primary={cert} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </Box>
              )}

              {/* Portfolio Tab */}
              {tabValue === 2 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Portfolio Projects
                  </Typography>
                  {projects.length === 0 ? (
                    <Typography color="text.secondary">No projects yet</Typography>
                  ) : (
                    <Grid container spacing={3}>
                      {projects.map((project) => (
                        <Grid item xs={12} sm={6} key={project._id}>
                          <Card 
                            sx={{ 
                              cursor: 'pointer',
                              transition: 'transform 0.2s',
                              '&:hover': { transform: 'translateY(-4px)' }
                            }}
                            onClick={() => navigate(`/project/${project._id}`)}
                          >
                            {project.images && project.images[0] && (
                              <CardMedia
                                component="img"
                                height="180"
                                image={project.images[0]}
                                alt={project.title}
                              />
                            )}
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                {project.title}
                              </Typography>
                              <Typography 
                                variant="body2" 
                                color="text.secondary" 
                                sx={{ mb: 2, minHeight: 40 }}
                              >
                                {project.description?.substring(0, 100)}
                                {project.description?.length > 100 ? '...' : ''}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                                {project.technologies?.slice(0, 3).map((tech, idx) => (
                                  <Chip key={idx} label={tech} size="small" />
                                ))}
                                {project.technologies?.length > 3 && (
                                  <Chip 
                                    label={`+${project.technologies.length - 3}`} 
                                    size="small" 
                                    variant="outlined"
                                  />
                                )}
                              </Box>

                              {project.demoUrl && (
                                <Button 
                                  size="small" 
                                  href={project.demoUrl}
                                  target="_blank"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  View Demo
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
  );
};

export default DeveloperProfile;
