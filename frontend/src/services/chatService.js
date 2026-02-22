import api from './api';

const chatService = {
  // Initiate chat with seller about a listing
  initiate: (data) => api.post('/chat/initiate', data),
  
  // Get or create conversation with seller
  getOrCreate: (sellerId) => api.get(`/chat/with/${sellerId}`),
};

export default chatService;
