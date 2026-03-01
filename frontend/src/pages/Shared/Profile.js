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
  Tabs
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
  LinkedIn
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { userAPI, projectAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const userId = id || currentUser?._id;
      
      if (!userId) {
        toast.error('Please login to view profile');
        navigate('/login');
        return;
      }

      const response = await userAPI.getById(userId);
      setUser(response.data.data);
      
      // Fetch projects if developer - check if already included in response
      if (response.data.data.role === 'developer') {
        if (response.data.projects) {
          setProjects(response.data.projects);
        } else {
          try {
            const projectsRes = await projectAPI.getAll({ developer: userId });
            setProjects(projectsRes.data.projects || []);
          } catch (error) {
            console.error('Error fetching projects:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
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

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">User not found</Alert>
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
                src={user.avatar}
              >
                {user.name?.[0]}
              </Avatar>
              
              <Typography variant="h5" gutterBottom>
                {user.name || 'User'}
              </Typography>
              
              {user.role && (
                <Chip 
                  label={user.role.toUpperCase()} 
                  color="primary" 
                  sx={{ mb: 2 }} 
                />
              )}

              {user.role === 'developer' && user.rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                  <Rating value={user.rating} precision={0.5} readOnly />
                  <Typography variant="body2">({user.rating.toFixed(1)})</Typography>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Contact Info */}
              <Box sx={{ textAlign: 'left' }}>
                {user.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Email fontSize="small" color="action" />
                    <Typography variant="body2">{user.email}</Typography>
                  </Box>
                )}

                {user.phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Phone fontSize="small" color="action" />
                    <Typography variant="body2">{user.phone}</Typography>
                  </Box>
                )}

                {user.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <LocationOn fontSize="small" color="action" />
                    <Typography variant="body2">{user.location}</Typography>
                  </Box>
                )}

                {user.role === 'developer' && user.availability && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CheckCircle fontSize="small" color="success" />
                    <Typography variant="body2">{user.availability}</Typography>
                  </Box>
                )}
              </Box>

              {/* Social Links */}
              {(user.portfolio || user.github || user.linkedin) && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {user.portfolio && (
                      <Button
                        startIcon={<Language />}
                        href={user.portfolio}
                        target="_blank"
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        Portfolio
                      </Button>
                    )}
                    {user.github && (
                      <Button
                        startIcon={<GitHub />}
                        href={user.github}
                        target="_blank"
                        variant="outlined"
                        size="small"
                        fullWidth
                      >
                        GitHub
                      </Button>
                    )}
                    {user.linkedin && (
                      <Button
                        startIcon={<LinkedIn />}
                        href={user.linkedin}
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

              {currentUser?._id === user._id && user.role && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate(`/${user.role}/profile-edit`)}
                  >
                    Edit Profile
                  </Button>
                </>
              )}
            </Paper>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
                <Tab label="About" />
                {user.role === 'developer' && <Tab label="Skills & Experience" />}
                {user.role === 'developer' && projects.length > 0 && <Tab label="Projects" />}
              </Tabs>

              {/* About Tab */}
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    About
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {user.bio || 'No bio available'}
                  </Typography>

                  {user.role === 'client' && user.company && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Company
                      </Typography>
                      <Typography variant="body1">{user.company}</Typography>
                    </Box>
                  )}

                  {user.role === 'developer' && (
                    <Grid container spacing={2} sx={{ mt: 2 }}>
                      {user.hourlyRate && (
                        <Grid item xs={6}>
                          <Card variant="outlined">
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AttachMoney color="primary" />
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    Hourly Rate
                                  </Typography>
                                  <Typography variant="h6">
                                    ${user.hourlyRate}
                                  </Typography>
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      )}
                      {user.completedProjects !== undefined && (
                        <Grid item xs={6}>
                          <Card variant="outlined">
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Work color="primary" />
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    Completed Projects
                                  </Typography>
                                  <Typography variant="h6">
                                    {user.completedProjects}
                                  </Typography>
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      )}
                    </Grid>
                  )}
                </Box>
              )}

              {/* Skills & Experience Tab */}
              {tabValue === 1 && user.role === 'developer' && (
                <Box>
                  {user.skills && user.skills.length > 0 && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Skills
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {user.skills.map((skill, index) => (
                          <Chip key={index} label={skill} color="primary" />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {user.experience && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Experience
                      </Typography>
                      <Typography variant="body1">
                        {user.experience}
                      </Typography>
                    </Box>
                  )}

                  {user.education && (
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        Education
                      </Typography>
                      <Typography variant="body1">
                        {user.education}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}

              {/* Projects Tab */}
              {tabValue === 2 && user.role === 'developer' && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Projects
                  </Typography>
                  {projects.length === 0 ? (
                    <Typography color="text.secondary">No projects yet</Typography>
                  ) : (
                    <Grid container spacing={2}>
                      {projects.map((project) => (
                        <Grid item xs={12} sm={6} key={project._id}>
                          <Card 
                            sx={{ cursor: 'pointer' }}
                            onClick={() => navigate(`/project/${project._id}`)}
                          >
                            {project.images && project.images[0] && (
                              <CardMedia
                                component="img"
                                height="140"
                                image={project.images[0]}
                                alt={project.title}
                              />
                            )}
                            <CardContent>
                              <Typography variant="h6" gutterBottom>
                                {project.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {project.description?.substring(0, 80)}...
                              </Typography>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {project.technologies?.slice(0, 3).map((tech, idx) => (
                                  <Chip key={idx} label={tech} size="small" />
                                ))}
                              </Box>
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

export default Profile;
