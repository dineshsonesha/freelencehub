import React, { useState } from 'react';
import {
  Box, Avatar, Typography, TextField,
  IconButton, Card, Chip,
} from '@mui/material';
import { SendOutlined, AttachFileOutlined } from '@mui/icons-material';
import { clientMessages } from '../../data/client.mock';
import { timeAgo } from '../../utils/formatDate';

const Messages = () => {
  const [active, setActive] = useState(clientMessages[0]);
  const [input, setInput] = useState('');
  const [chats, setChats] = useState(clientMessages);

  const send = () => {
    if (!input.trim()) return;
    const msg = { from: 'me', text: input, time: new Date().toISOString() };
    setChats(prev => prev.map(c => c.id === active.id ? { ...c, messages: [...c.messages, msg], lastMessage: input, unread: 0 } : c));
    setActive(prev => ({ ...prev, messages: [...prev.messages, msg] }));
    setInput('');
  };

  return (
    <Box>
      <Card sx={{ display: 'flex', height: '70vh', overflow: 'hidden' }}>
        {/* Conversation list */}
        <Box sx={{ width: { xs: '100%', sm: 280 }, borderRight: '1px solid', borderColor: 'divider', display: { xs: active ? 'none' : 'block', sm: 'block' }, overflowY: 'auto', overflowX: 'hidden', flexShrink: 0 }}>
          {chats.map(conv => (
            <Box key={conv.id} onClick={() => setActive(conv)} sx={{
              p: 2, cursor: 'pointer', borderBottom: '1px solid', borderColor: 'divider',
              bgcolor: active?.id === conv.id ? 'action.selected' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
            }}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar src={conv.with.avatar} sx={{ width: 42, height: 42 }} />
                  {conv.with.online && (
                    <Box sx={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, bgcolor: '#10b981', borderRadius: '50%', border: '2px solid white' }} />
                  )}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" fontWeight={700} noWrap>{conv.with.name}</Typography>
                    {conv.unread > 0 && (
                      <Chip label={conv.unread} size="small" color="primary" sx={{ height: 18, fontSize: 10 }} />
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary" noWrap>{conv.lastMessage}</Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>

        {/* Chat window */}
        {active && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar src={active.with.avatar} sx={{ width: 36, height: 36 }} />
                {active.with.online && <Box sx={{ position: 'absolute', bottom: 0, right: 0, width: 9, height: 9, bgcolor: '#10b981', borderRadius: '50%', border: '2px solid white' }} />}
              </Box>
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>{active.with.name}</Typography>
                <Typography variant="caption" color={active.with.online ? '#10b981' : 'text.secondary'}>
                  {active.with.online ? 'Online' : 'Offline'}
                </Typography>
              </Box>
            </Box>

            {/* Messages */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {active.messages.map((msg, i) => {
                const isMe = msg.from === 'me';
                return (
                  <Box key={i} sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: 1 }}>
                    {!isMe && <Avatar src={active.with.avatar} sx={{ width: 28, height: 28, mt: 0.5 }} />}
                    <Box sx={{ maxWidth: '70%' }}>
                      <Box sx={{
                        px: 2, py: 1, borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        bgcolor: isMe ? 'primary.main' : 'action.hover',
                        color: isMe ? '#fff' : 'text.primary',
                      }}>
                        <Typography variant="body2">{msg.text}</Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, display: 'block', textAlign: isMe ? 'right' : 'left' }}>
                        {timeAgo(msg.time)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* Input */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1 }}>
              <TextField
                fullWidth size="small" placeholder="Type a message..."
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                InputProps={{ sx: { borderRadius: 3 } }}
              />
              <IconButton color="default"><AttachFileOutlined fontSize="small" /></IconButton>
              <IconButton color="primary" onClick={send} disabled={!input.trim()}><SendOutlined /></IconButton>
            </Box>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default Messages;
