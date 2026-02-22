import api from './api';

const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  getUnread: () => api.get('/notifications/unread'),
  markAllRead: () => api.put('/notifications/read-all'),
};

export default notificationService;
