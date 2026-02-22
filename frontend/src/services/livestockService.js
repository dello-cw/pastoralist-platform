import api from './api';

const livestockService = {
  getAll: (params) => api.get('/livestock', { params }),
  getOne: (id) => api.get(`/livestock/${id}`),
  create: (data) => api.post('/livestock', data),
  update: (id, data) => api.put(`/livestock/${id}`, data),
  delete: (id) => api.delete(`/livestock/${id}`),
  getStats: () => api.get('/livestock/stats'),
};

export default livestockService;
