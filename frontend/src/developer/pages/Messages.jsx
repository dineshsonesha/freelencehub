import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, Divider, TextField, IconButton, Badge, Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { developerMessages as rawMessages } from '../../data/developer.mock';

// Normalize: support both flat {name,avatar} and nested {with:{name,avatar}} structures
const developerMessages = rawMessages.map(c => ({
  ...c,
  name: c.name || c.with?.name || 'Unknown',
  avatar: c.avatar || c.with?.avatar || '',
  online: c.online !== undefined ? c.online : c.with?.online || false,
}));

const Messages = () => {
  const [allConvs, setAllConvs] = useState(developerMessages);
  const [activeConv, setActiveConv] = useState(developerMessages[0]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), from: 'me', text: input.trim(), time: 'Just now', read: true };
    setAllConvs(convs => convs.map(c => c.id === activeConv.id ? { ...c, messages: [...c.messages, newMsg], lastMessage: input.trim() } : c));
    setActiveConv(c => ({ ...c, messages: [...c.messages, newMsg], lastMessage: input.trim() }));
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
              {allConvs.map(conv => (
                <ListItem key={conv.id} button selected={activeConv.id === conv.id} onClick={() => setActiveConv(conv)}
                  sx={{ '&.Mui-selected': { bgcolor: 'action.selected' }, cursor: 'pointer' }}>
                  <ListItemAvatar>
                    <Badge color="success" variant="dot" invisible={!conv.online}>
                      <Avatar src={conv.avatar}>{conv.name[0]}</Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2" fontWeight={700}>{conv.name}</Typography>{conv.unread > 0 && <Chip label={conv.unread} size="small" color="primary" />}</Box>}
                    secondary={<Typography variant="caption" color="text.secondary" noWrap>{conv.lastMessage}</Typography>} />
                </ListItem>
              ))}
            </List>
          </Card>
        </Grid>

        <Grid item xs={12} md={8} sx={{ height: '100%' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={activeConv.avatar}>{activeConv.name[0]}</Avatar>
              <Box>
                <Typography fontWeight={700}>{activeConv.name}</Typography>
                <Typography variant="caption" color="success.main">{activeConv.online ? 'Online' : 'Offline'}</Typography>
              </Box>
            </CardContent>
            <Divider />
            <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
              {activeConv.messages.map(m => (
                <Box key={m.id} sx={{ display: 'flex', justifyContent: m.from === 'me' ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                  {m.from !== 'me' && <Avatar src={activeConv.avatar} sx={{ width: 28, height: 28, mr: 1, mt: 0.5 }}>{activeConv.name[0]}</Avatar>}
                  <Box>
                    <Box sx={{ maxWidth: 360, bgcolor: m.from === 'me' ? 'primary.main' : 'action.hover', color: m.from === 'me' ? '#fff' : 'text.primary', px: 2, py: 1.25, borderRadius: 2 }}>
                      <Typography variant="body2">{m.text}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>{m.time}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
            <Divider />
            <Box sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField fullWidth placeholder="Type a message…" size="small" value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())} />
              <IconButton color="primary" onClick={send} disabled={!input.trim()}><SendIcon /></IconButton>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Messages;
