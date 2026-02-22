import api from './api';

const messageService = {
  // Send a message
  send: (data) => api.post('/messages', data),
  
  // Get conversation with a specific user
  getConversation: (userId) => api.get(`/messages/${userId}`),
  
  // Get all conversations
  getConversations: () => api.get('/messages/conversations'),
  
  // Get unread message count
  getUnread: () => api.get('/messages/unread'),
};

export default messageService;
