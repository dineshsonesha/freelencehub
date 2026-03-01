import React, { useState, useRef } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Avatar,
  Chip, CircularProgress, IconButton, Divider, Grid,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import { developerProfile } from '../../data/developer.mock';

const QUICK_PROMPTS = [
  'Review my code for best practices',
  'Help me write a cover letter for a React job',
  'Estimate timeline for a MERN project',
  'Suggest pricing for my skills',
  'Generate project documentation outline',
];

const AI_REPLIES = [
  "Great question! Here's a detailed breakdown based on current industry standards and best practices. I'd recommend focusing on clean code principles, proper error handling, and comprehensive testing.",
  "I can help with that! Based on your profile as a {title}, consider highlighting your experience with real-world projects and quantifying your achievements wherever possible.",
  "For a typical MERN stack project, the timeline depends heavily on complexity. A basic CRUD app: 1–2 weeks. A full-featured SaaS: 2–4 months. Breaking it into milestones helps manage scope.",
  "Based on your skill level and market data, your skills are worth ₹60–₹120/hour. Start competitive, then raise rates after building reviews.",
  "Here's a solid documentation structure: 1) Overview & Goals 2) Architecture Diagram 3) Setup Instructions 4) API Reference 5) Deployment Guide 6) Troubleshooting.",
];

let aiIdx = 0;

const AITools = () => {
  const [msgs, setMsgs] = useState([{ from: 'ai', text: `Hi ${developerProfile.name.split(' ')[0]}! I'm your AI coding assistant. Ask me anything — code review, project planning, writing help, or career advice.` }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  const send = (text) => {
    const t = text || input.trim();
    if (!t) return;
    setInput('');
    setMsgs(m => [...m, { from: 'user', text: t }]);
    setLoading(true);
    setTimeout(() => {
      setMsgs(m => [...m, { from: 'ai', text: AI_REPLIES[aiIdx % AI_REPLIES.length] }]);
      aiIdx++;
      setLoading(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, 1200);
  };

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" mb={3}>Get help with code reviews, writing, project planning, and career decisions.</Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={700} mb={2}>Quick Prompts</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {QUICK_PROMPTS.map(p => (
                  <Button key={p} variant="outlined" size="small" sx={{ textAlign: 'left', justifyContent: 'flex-start', textTransform: 'none' }} onClick={() => send(p)}>{p}</Button>
                ))}
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={1}>CAPABILITIES</Typography>
              {['Code Review', 'Documentation', 'Proposals', 'Pricing', 'Timeline Estimates'].map(c => (
                <Chip key={c} label={c} size="small" sx={{ m: 0.3 }} />
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={9}>
          <Card sx={{ display: 'flex', flexDirection: 'column', height: 500 }}>
            <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
              {msgs.map((m, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 2, flexDirection: m.from === 'user' ? 'row-reverse' : 'row' }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: m.from === 'ai' ? 'primary.main' : 'secondary.main', flexShrink: 0 }}>
                    {m.from === 'ai' ? <SmartToyIcon fontSize="small" /> : <PersonIcon fontSize="small" />}
                  </Avatar>
                  <Box sx={{ maxWidth: '75%', bgcolor: m.from === 'ai' ? 'action.hover' : 'primary.main', color: m.from === 'user' ? '#fff' : 'text.primary', px: 2, py: 1.5, borderRadius: 2 }}>
                    <Typography variant="body2">{m.text}</Typography>
                  </Box>
                </Box>
              ))}
              {loading && (
                <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', flexShrink: 0 }}><SmartToyIcon fontSize="small" /></Avatar>
                  <Box sx={{ bgcolor: 'action.hover', px: 2, py: 1.5, borderRadius: 2 }}>
                    <CircularProgress size={16} />
                  </Box>
                </Box>
              )}
              <div ref={endRef} />
            </Box>
            <Divider />
            <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField fullWidth placeholder="Ask anything…" value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())} size="small" />
              <IconButton color="primary" onClick={() => send()} disabled={!input.trim() || loading}><SendIcon /></IconButton>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AITools;
