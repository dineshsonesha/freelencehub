import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Card, Typography, IconButton, TextField, Avatar,
  Divider, Fab, Grow, Tooltip, Chip, Portal,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CloseIcon     from '@mui/icons-material/Close';
import SendIcon      from '@mui/icons-material/Send';
import PersonIcon    from '@mui/icons-material/Person';

const REPLIES = [
  "Great question! Based on current platform data, I'd recommend setting a clear budget range and detailed job description to attract quality proposals faster.",
  "I understand. For best results, try shortlisting candidates within 48 hours of receiving proposals — it improves your hiring success rate by 60%.",
  "Here are some tips: break your project into milestones, communicate daily with your developer, and use the built-in escrow for safe payments.",
  "That's a common challenge. Most successful clients handle this by setting clear milestone deadlines and checking progress updates weekly.",
  "I can help draft a professional job post for you! Just share what you need built and I'll generate a structured description.",
];

const QUICK_PROMPTS = [
  'How do I post a job?',
  'Tips for hiring a developer',
  'How does payment work?',
];

let aiIdx = 0;

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const CHATBOT_URL = `${API_BASE}/chatbot`;

const AIFloatChat = ({ role = 'client' }) => {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState([
    { from: 'ai', text: "Hi! I'm your AI assistant 👋 How can I help you today?" },
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  const roleColors = { client: '#6366f1', developer: '#10b981', admin: '#f59e0b' };
  const accent = roleColors[role] || '#6366f1';

  useEffect(() => {
    if (open) setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [open, msgs]);

  const send = async (text) => {
    const t = (text || input).trim();
    if (!t) return;
    setInput('');
    
    const newMsgs = [...msgs, { from: 'user', text: t }];
    setMsgs(newMsgs);
    setLoading(true);

    try {
      const response = await fetch(CHATBOT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: t,
          history: msgs.slice(1) // send previous messages (excluding the first greeting)
        }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.ok && data?.success) {
        setMsgs([...newMsgs, { from: 'ai', text: data.data.reply }]);
      } else {
        const serverError = data?.error || data?.message;
        setMsgs([...newMsgs, { from: 'ai', text: serverError || "AI service is temporarily unavailable. Please try again in a moment." }]);
      }
    } catch (error) {
      setMsgs([...newMsgs, { from: 'ai', text: "Backend is offline or unreachable. Please start the server and try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1400, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <Grow in={open} unmountOnExit>
        <Card elevation={12} sx={{ width: 340, mb: 1.5, borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ px: 2, py: 1.5, bgcolor: accent, color: '#fff', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SmartToyIcon fontSize="small" />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" fontWeight={700}>AI Assistant</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#86efac' }} />
                <Typography variant="caption" sx={{ opacity: 0.9 }}>Always available</Typography>
              </Box>
            </Box>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: 'rgba(255,255,255,0.8)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box
            sx={{
              height: 300, overflowY: 'auto', overflowX: 'hidden', p: 2,
              bgcolor: 'background.default',
              '&::-webkit-scrollbar': { width: 4 },
              '&::-webkit-scrollbar-thumb': { borderRadius: 2, bgcolor: 'text.disabled' },
            }}
          >
            {msgs.map((m, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1.5, flexDirection: m.from === 'user' ? 'row-reverse' : 'row' }}>
                <Avatar sx={{ width: 26, height: 26, bgcolor: m.from === 'ai' ? accent : 'grey.300', flexShrink: 0, mt: 0.3 }}>
                  {m.from === 'ai'
                    ? <SmartToyIcon sx={{ fontSize: 14 }} />
                    : <PersonIcon sx={{ fontSize: 14, color: 'grey.700' }} />
                  }
                </Avatar>
                <Box
                  sx={{
                    maxWidth: '78%',
                    bgcolor: m.from === 'ai' ? 'background.paper' : accent,
                    color: m.from === 'user' ? '#fff' : 'text.primary',
                    px: 1.5, py: 1,
                    borderRadius: m.from === 'ai' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
                    boxShadow: 1,
                  }}
                >
                  <Typography variant="body2" lineHeight={1.5} dangerouslySetInnerHTML={{ __html: m.text.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*(.*?)\*/g, "<em>$1</em>").replace(/\n/g, "<br/>") }} />
                </Box>
              </Box>
            ))}
            {loading && (
              <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
                <Avatar sx={{ width: 26, height: 26, bgcolor: accent, flexShrink: 0 }}>
                  <SmartToyIcon sx={{ fontSize: 14 }} />
                </Avatar>
                <Box sx={{ bgcolor: 'background.paper', px: 1.5, py: 1, borderRadius: '4px 12px 12px 12px', boxShadow: 1 }}>
                  <Box sx={{ display: 'flex', gap: 0.4, alignItems: 'center', height: 20 }}>
                    {[0, 1, 2].map((i) => (
                      <Box key={i} sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', animation: `bounce 1.2s ${i * 0.2}s infinite`, '@keyframes bounce': { '0%,80%,100%': { transform: 'scale(0.6)' }, '40%': { transform: 'scale(1)' } } }} />
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
            <div ref={endRef} />
          </Box>

          {msgs.length <= 2 && (
            <Box sx={{ px: 2, py: 1, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                {QUICK_PROMPTS.map((p) => (
                  <Chip
                    key={p} label={p} size="small" onClick={() => send(p)} clickable
                    sx={{ fontSize: 11, cursor: 'pointer', '&:hover': { bgcolor: `${accent}18` } }}
                  />
                ))}
              </Box>
            </Box>
          )}

          <Divider />

          <Box sx={{ px: 1.5, py: 1.25, bgcolor: 'background.paper', display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField
              fullWidth size="small" placeholder="Ask anything…"
              value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '20px',
                  backgroundColor: 'transparent',
                  '& fieldset': {
                    borderColor: 'divider',
                  },
                  '&:hover fieldset': {
                    borderColor: 'text.secondary',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: accent,
                  }
                },
                '& .MuiInputBase-root': {
                  backgroundColor: 'transparent !important',
                },
                '& .MuiInputBase-input': {
                  backgroundColor: 'transparent !important',
                }
              }}
            />
            <IconButton
              size="small" onClick={() => send()} disabled={!input.trim() || loading}
              sx={{ bgcolor: accent, color: '#fff', '&:hover': { bgcolor: accent, filter: 'brightness(0.9)' }, '&:disabled': { bgcolor: 'action.disabledBackground' }, width: 34, height: 34, borderRadius: 2 }}
            >
              <SendIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Card>
      </Grow>

      <Tooltip title={open ? '' : 'AI Assistant'} placement="left">
        <Fab
          onClick={() => setOpen((o) => !o)}
          size="medium"
          sx={{
            bgcolor: accent, color: '#fff', boxShadow: 4,
            '&:hover': { bgcolor: accent, filter: 'brightness(0.9)', transform: 'scale(1.05)' },
            transition: 'all 0.2s ease', position: 'relative',
          }}
        >
          {open ? <CloseIcon /> : <SmartToyIcon />}
          {!open && (
            <Box sx={{ position: 'absolute', top: 2, right: 2, width: 10, height: 10, bgcolor: '#10b981', borderRadius: '50%', border: '2px solid white' }} />
          )}
        </Fab>
      </Tooltip>
      </Box>
    </Portal>
  );
};

export default AIFloatChat;


