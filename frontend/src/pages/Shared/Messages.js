import React, { useEffect, useState } from 'react';
import { Container, Grid, Paper, List, ListItem, ListItemText, ListItemAvatar, Avatar, TextField, Button, Box, Typography } from '@mui/material';
import { Send } from '@mui/icons-material';
import { messageAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Messages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await messageAPI.getConversations();
      setConversations(response.data.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await messageAPI.getMessages(userId);
      setMessages(response.data.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await messageAPI.send({
        receiverId: selectedConversation,
        content: newMessage
      });
      setNewMessage('');
      fetchMessages(selectedConversation);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Messages
        </Typography>

        <Grid container spacing={2} sx={{ height: '70vh' }}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ height: '100%', overflow: 'auto' }}>
              <List>
                {conversations.map((conv) => (
                  <ListItem
                    button
                    key={conv._id}
                    onClick={() => {
                      setSelectedConversation(conv.otherUser);
                      fetchMessages(conv.otherUser);
                    }}
                    selected={selectedConversation === conv.otherUser}
                  >
                    <ListItemAvatar>
                      <Avatar>{conv.otherUserName?.charAt(0)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={conv.otherUserName}
                      secondary={conv.lastMessage?.substring(0, 30)}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
                {messages.map((msg) => (
                  <Box
                    key={msg._id}
                    sx={{
                      display: 'flex',
                      justifyContent: msg.sender._id === user.id ? 'flex-end' : 'flex-start',
                      mb: 2
                    }}
                  >
                    <Paper
                      sx={{
                        p: 2,
                        maxWidth: '70%',
                        backgroundColor: msg.sender._id === user.id ? '#1976d2' : '#f5f5f5',
                        color: msg.sender._id === user.id ? 'white' : 'black'
                      }}
                    >
                      <Typography variant="body2">{msg.content}</Typography>
                    </Paper>
                  </Box>
                ))}
              </Box>

              <Box sx={{ p: 2, borderTop: '1px solid #ddd' }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    fullWidth
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button
                    variant="contained"
                    onClick={handleSendMessage}
                    endIcon={<Send />}
                  >
                    Send
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
  );
};

export default Messages;
