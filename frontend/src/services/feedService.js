import api from './api';

const feedService = {
  getAll: (params) => api.get('/feeds', { params }),
  getOne: (id) => api.get(`/feeds/${id}`),
  
  // Create with FormData for image upload
  create: (formData) => api.post('/feeds', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  update: (id, data) => api.put(`/feeds/${id}`, data),
  delete: (id) => api.delete(`/feeds/${id}`),
  getMyFeeds: (params) => api.get('/feeds/my-feeds', { params }),
  search: (params) => api.get('/feeds/search', { params }),
};

export default feedService;
