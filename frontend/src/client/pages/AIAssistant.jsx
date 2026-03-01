import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, IconButton,
  Chip, Button, Grid, Avatar, Divider,
} from '@mui/material';
import { SendOutlined, SmartToyOutlined, PersonOutlined } from '@mui/icons-material';
import { aiMessages } from '../../data/client.mock';

const SUGGESTIONS = [
  'Find me top React developers under ₹80/hr',
  'Write a job description for a mobile app project',
  'What skills should I require for a REST API project?',
  'Evaluate this proposal for fair pricing',
  'What\'s the average cost for a SaaS dashboard?',
];

const AIAssistant = () => {
  const [messages, setMessages] = useState(aiMessages);
  const [input, setInput] = useState('');

  const send = (text) => {
    const userMsg = { role: 'user', text };
    const aiReply = { role: 'assistant', text: `I'm analyzing your request: "${text}". Based on current platform data, here are my recommendations...\n\n✅ For this type of project, you should look for developers with 3+ years of relevant experience, a minimum rating of 4.5, and at least 10 completed projects. Budget typically ranges from ₹2,500–₹8,000 depending on complexity.` };
    setMessages(prev => [...prev, userMsg, aiReply]);
    setInput('');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Avatar sx={{ bgcolor: '#6366f1', width: 42, height: 42 }}>
          <SmartToyOutlined />
        </Avatar>
        <Box>
          <Typography variant="h5" fontWeight={700}>AI Assistant</Typography>
          <Typography variant="body2" color="text.secondary">Powered by FreelanceHub AI · Always available</Typography>
        </Box>
        <Chip label="Online" size="small" color="success" sx={{ ml: 'auto' }} />
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '65vh', display: 'flex', flexDirection: 'column' }}>
            {/* Messages area */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {messages.map((msg, i) => {
                const isAI = msg.role === 'assistant';
                return (
                  <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', justifyContent: isAI ? 'flex-start' : 'flex-end' }}>
                    {isAI && (
                      <Avatar sx={{ bgcolor: '#6366f1', width: 32, height: 32, flexShrink: 0 }}>
                        <SmartToyOutlined sx={{ fontSize: 16 }} />
                      </Avatar>
                    )}
                    <Box sx={{
                      maxWidth: '80%',
                      bgcolor: isAI ? 'action.hover' : 'primary.main',
                      color: isAI ? 'text.primary' : '#fff',
                      p: 2, borderRadius: isAI ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                    }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>{msg.text}</Typography>
                    </Box>
                    {!isAI && (
                      <Avatar sx={{ width: 32, height: 32, flexShrink: 0 }}>
                        <PersonOutlined sx={{ fontSize: 16 }} />
                      </Avatar>
                    )}
                  </Box>
                );
              })}
            </Box>

            <Divider />
            {/* Input */}
            <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField
                fullWidth size="small" placeholder="Ask me anything about your freelance projects..."
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && input.trim() && send(input)}
                InputProps={{ sx: { borderRadius: 3 } }}
              />
              <IconButton color="primary" onClick={() => input.trim() && send(input)} disabled={!input.trim()}>
                <SendOutlined />
              </IconButton>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Quick Prompts</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {SUGGESTIONS.map((s, i) => (
                  <Button key={i} variant="outlined" size="small" fullWidth sx={{ textAlign: 'left', justifyContent: 'flex-start', borderRadius: 2, fontSize: 12 }}
                    onClick={() => send(s)}>
                    {s}
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AIAssistant;
