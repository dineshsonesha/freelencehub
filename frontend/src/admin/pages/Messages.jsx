import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, Divider, TextField, IconButton, Badge, Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { adminMessages as rawMessages } from '../../data/admin.mock';

// Build conversation objects from the flat adminMessages records
const adminConvs = rawMessages.map((m, i) => ({
  id: m.id,
  name: m.from,
  avatar: `https://i.pravatar.cc/150?img=${30 + i}`,
  role: 'User',
  lastMessage: m.content,
  unread: m.flagged ? 1 : 0,
  messages: [
    { id: 1, from: m.from, text: m.content, time: m.date },
  ],
}));

const Messages = () => {
  const [active, setActive] = useState(adminConvs[0]);
  const [all, setAll] = useState(adminConvs);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    const msg = { id: Date.now(), from: 'me', text: input.trim(), time: 'Just now' };
    setAll(cs => cs.map(c => c.id === active.id ? { ...c, messages: [...c.messages, msg], lastMessage: input.trim() } : c));
    setActive(c => ({ ...c, messages: [...c.messages, msg] }));
    setInput('');
  };

  return (
    <Box>
      <Grid container spacing={2} sx={{ height: '70vh' }}>
        <Grid item xs={12} md={4} sx={{ height: '100%' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 1 }}>
              <Typography variant="h6" fontWeight={700}>Conversations</Typography>
            </CardContent>
            <Divider />
            <List sx={{ flex: 1, overflowY: 'auto', p: 0 }}>
              {all.map(conv => (
                <ListItem key={conv.id} button selected={active.id === conv.id} onClick={() => setActive(conv)}
                  sx={{ '&.Mui-selected': { bgcolor: 'action.selected' }, cursor: 'pointer' }}>
                  <ListItemAvatar>
                    <Badge color="warning" variant="dot" invisible={!conv.unread}>
                      <Avatar src={conv.avatar}>{conv.name[0]}</Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2" fontWeight={700}>{conv.name}</Typography>{conv.unread > 0 && <Chip label={conv.unread} size="small" color="warning" />}</Box>}
                    secondary={<Typography variant="caption" noWrap>{conv.lastMessage}</Typography>}
                  />
                </ListItem>
              ))}
            </List>
          </Card>
        </Grid>

        <Grid item xs={12} md={8} sx={{ height: '100%' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={active.avatar}>{active.name[0]}</Avatar>
              <Box>
                <Typography fontWeight={700}>{active.name}</Typography>
                <Chip label={active.role || 'User'} size="small" color="warning" variant="outlined" />
              </Box>
            </CardContent>
            <Divider />
            <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
              {active.messages.map(m => (
                <Box key={m.id} sx={{ display: 'flex', justifyContent: m.from === 'me' ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                  {m.from !== 'me' && <Avatar src={active.avatar} sx={{ width: 28, height: 28, mr: 1, mt: 0.5 }}>{active.name[0]}</Avatar>}
                  <Box sx={{ maxWidth: 360, bgcolor: m.from === 'me' ? 'warning.main' : 'action.hover', color: m.from === 'me' ? '#fff' : 'text.primary', px: 2, py: 1.25, borderRadius: 2 }}>
                    <Typography variant="body2">{m.text}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>{m.time}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
            <Divider />
            <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField fullWidth placeholder="Type a message…" size="small" value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())} />
              <IconButton color="warning" onClick={send} disabled={!input.trim()}><SendIcon /></IconButton>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Messages;
