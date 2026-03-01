import React from 'react';
import { Box, Typography, Button, Chip, Card, Grid, Avatar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  WorkOutlined, PersonOutlined, SmartToyOutlined, StorefrontOutlined,
  ArrowForwardOutlined,
} from '@mui/icons-material';

const features = [
  { icon: WorkOutlined, title: 'Post & Manage Jobs', desc: 'Create jobs, receive proposals, and hire top talent seamlessly.', color: '#6366f1' },
  { icon: PersonOutlined, title: 'Developer Profiles', desc: 'Showcase your portfolio, skills, and experience to attract clients.', color: '#10b981' },
  { icon: SmartToyOutlined, title: 'AI Matching', desc: 'Get AI-powered developer suggestions tailored to your project.', color: '#f59e0b' },
  { icon: StorefrontOutlined, title: 'Marketplace', desc: 'Buy and sell prebuilt projects, templates and components.', color: '#ef4444' },
];

const stats = [
  { label: 'Freelancers', value: '4,800+' },
  { label: 'Jobs Posted', value: '3,100+' },
  { label: 'Projects Sold', value: '1,200+' },
  { label: 'Avg Rating', value: '4.8 ★' },
];

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Hero */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
          py: { xs: 8, md: 14 },
          px: 3,
          textAlign: 'center',
          color: '#fff',
        }}
      >
        <Chip label="Production-Ready SaaS Demo" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', mb: 3, fontWeight: 600 }} />
        <Typography variant="h2" fontWeight={800} sx={{ mb: 2, fontSize: { xs: '2rem', md: '3.2rem' } }}>
          The Future of Freelancing
        </Typography>
        <Typography variant="h6" sx={{ mb: 5, opacity: 0.9, maxWidth: 560, mx: 'auto', fontWeight: 400 }}>
          Connect clients, developers & admins on a single AI-powered platform. Built for demos, investors & real users.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/client/dashboard')}
            endIcon={<ArrowForwardOutlined />}
            sx={{ bgcolor: '#fff', color: '#6366f1', '&:hover': { bgcolor: '#f0f0ff' }, fontWeight: 700, px: 4 }}
          >
            Client Portal
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/developer/dashboard')}
            sx={{ borderColor: '#fff', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' }, px: 4 }}
          >
            Developer Portal
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/admin/dashboard')}
            sx={{ borderColor: 'rgba(255,255,255,0.6)', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }, px: 3 }}
          >
            Admin Panel
          </Button>
        </Box>
      </Box>

      {/* Stats */}
      <Box sx={{ bgcolor: 'background.paper', py: 4, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Grid container justifyContent="center" spacing={2}>
          {stats.map(s => (
            <Grid item xs={6} sm={3} key={s.label} sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={800} color="primary">{s.value}</Typography>
              <Typography variant="body2" color="text.secondary">{s.label}</Typography>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Features */}
      <Box sx={{ py: 8, px: 3, maxWidth: 1100, mx: 'auto' }}>
        <Typography variant="h4" fontWeight={800} textAlign="center" mb={1}>Built for Everyone</Typography>
        <Typography variant="body1" color="text.secondary" textAlign="center" mb={6}>
          Three role-specific portals, AI-powered matching, and a thriving marketplace.
        </Typography>
        <Grid container spacing={3}>
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Grid item xs={12} sm={6} md={3} key={f.title}>
                <Card sx={{ p: 3, height: '100%', '&:hover': { transform: 'translateY(-4px)', transition: 'all 0.2s' } }}>
                  <Avatar sx={{ bgcolor: `${f.color}18`, mb: 2, width: 48, height: 48, borderRadius: '12px' }}>
                    <Icon sx={{ color: f.color, fontSize: 24 }} />
                  </Avatar>
                  <Typography variant="subtitle1" fontWeight={700} mb={1}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* CTA */}
      <Box sx={{ bgcolor: '#f0f0ff', py: 8, px: 3, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight={800} mb={2}>Explore the Demo</Typography>
        <Typography variant="body1" color="text.secondary" mb={4}>Jump into any portal — no login required.</Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[{ label: 'Client Portal', path: '/client/dashboard', color: '#6366f1' },
            { label: 'Developer Portal', path: '/developer/dashboard', color: '#10b981' },
            { label: 'Admin Panel', path: '/admin/dashboard', color: '#f59e0b' }].map(p => (
            <Button key={p.label} variant="contained" onClick={() => navigate(p.path)}
              sx={{ bgcolor: p.color, '&:hover': { bgcolor: p.color, opacity: 0.9 }, px: 4, fontWeight: 700 }}>
              {p.label}
            </Button>
          ))}
        </Box>
      </Box>

      <Box sx={{ py: 3, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">© 2025 FreelanceHub · UI-Only Demo</Typography>
      </Box>
    </Box>
  );
};

export default LandingPage;
