import api from './api';

const orderService = {
  getAll: (params) => api.get('/orders', { params }),
  getOne: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  accept: (id) => api.put(`/orders/${id}/accept`),
  reject: (id) => api.put(`/orders/${id}/reject`),
  counter: (id, data) => api.put(`/orders/${id}/counter`, data),
  complete: (id) => api.put(`/orders/${id}/complete`),
};

export default orderService;
